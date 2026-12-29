import { useEffect, useRef, useState } from 'react';
import { GOBLIN_CAMPAIGN_STAGES } from '../../game/campaign';
import {
  ACHIEVEMENT_DEFS,
  addSeasonPassPoints,
  BUILDING_DEFS,
  canPlaceBuildingAt,
  createInitialSeasonPassState,
  createInitialSiegeLevels,
  createInitialSieges,
  DAILY_QUEST_DEFS,
  formatNumber,
  generateAllianceDonation,
  getActiveSuperTroopTypes,
  getArmyCapacity,
  getArmyUsed,
  getBuilderCapacity,
  getBuildingBuildTime,
  getBuildingUpgradeCost,
  getChampionStats,
  getClanCastleCapacity,
  getClanCastleHousingUsed,
  getClanCastleLevel,
  getClanCastleTreasuryCap,
  getCollectorCapacity,
  getCollectorRatePerMinute,
  getGemCostForSeconds,
  getKingStats,
  getLaboratoryLevel,
  getLaboratorySpeedMultiplier,
  getMaxBuildingsOfType,
  getQueenStats,
  getResourceCapacities,
  getSiegeScaledStats,
  getSpellScaledStats,
  getTotalSiegesCount,
  getTotalSpellsCount,
  getTownHallLevel,
  getTrainingSpeedMultiplier,
  getTroopScaledStats,
  getUnclaimedSeasonPassCount,
  getWardenStats,
  getWorkshopLevel,
  GRID_COLS,
  GRID_ROWS,
  HERO_EQUIPMENT_DEFS,
  HERO_PET_DEFS,
  isSuperTroopActive,
  KING_SKINS,
  MAGIC_ITEM_DEFS,
  MAGIC_ITEM_ORDER,
  MAX_ACTIVE_SUPER_TROOPS,
  MAX_EQUIPMENT_LEVEL,
  MAX_MAGIC_ITEM_STACK,
  MAX_SIEGE_CAPACITY,
  MAX_SPELLS_CAPACITY,
  QUEEN_SKINS,
  RESOURCE_POTION_DURATION_SEC,
  RESOURCE_POTION_MULTIPLIER,
  ROYAL_CHAMPION_UNLOCK_TH,
  SEASON_PASS_GOLD_COST_GEMS,
  SEASON_PASS_TIERS,
  SIEGE_DEFS,
  snapshotBuildingPositions,
  SPELL_DEFS,
  SUPER_TROOP_DEFS,
  SUPER_TROOP_DURATION_SEC,
  TRAINING_POTION_DURATION_SEC,
  TRAINING_POTION_MULTIPLIER,
  TROOP_DEFS,
  TROOP_ORDER,
} from '../../game/config';
import { sound } from '../../game/sound';
import type {
  ActivityKind,
  ArmyCounts,
  BattlePhotoCard,
  BattleReplay,
  BuildingType,
  ClanCapitalDistrictId,
  FloatingText,
  GameState,
  GoblinStage,
  HeroEquipmentId,
  HeroId,
  HeroPetId,
  KingSkinId,
  MagicItemType,
  QueenSkinId,
  RaidSummary,
  SiegeMachineType,
  SpellCounts,
  SpellType,
  TroopType,
  WarTargetSlot,
  WarTournamentRound,
} from '../../game/types';
import {
  advanceBracketOnRoundComplete,
  computeTournamentRewards,
  computeWarRewards,
  createTournamentBracket,
  generateWarMatch,
  getLeagueForTrophies,
  getOpponentForMatch,
  getPlayerMatchForRound,
  WAR_PREP_DURATION_SEC,
  WAR_ROUND_NAMES,
  type MedalShopItem,
} from '../../game/warLeague';
import {
  CAPITAL_FREE_FORGE_AMOUNT,
  CAPITAL_FREE_FORGE_COOLDOWN_MS,
  CAPITAL_WEEKEND_ATTACKS,
  CLAN_CAPITAL_DISTRICT_DEFS,
  createInitialClanCapitalDistricts,
  createInitialClanCapitalState,
  getCapitalDistrictTemplate,
  getCapitalRaidLoadout,
  getDistrictUpgradeCost,
  MAX_CAPITAL_DISTRICT_LEVEL,
  type CapitalForgeRecipe,
  type RaidMedalShopItem,
} from '../../game/clanCapital';
import {
  CLAN_GAME_CHALLENGES,
  CLAN_GAMES_BONUS_PICK_POINTS,
  CLAN_GAMES_PERSONAL_CAP,
  CLAN_GAMES_TIERS,
  advanceClanGamesProgress,
  createInitialClanGamesState,
  getClanGamesAlertCount,
  getClanGamesTotalPoints,
  pickBoardChallenges,
  type ClanGamesRewardOption,
} from '../../game/clanGames';
import { BuildDrawer } from './BuildDrawer';
import { CampaignModal } from './CampaignModal';
import { ClanCapitalModal } from './ClanCapitalModal';
import { ClanCastleModal } from './ClanCastleModal';
import { ClanGamesModal } from './ClanGamesModal';
import { ClanWarModal } from './ClanWarModal';
import { LaboratoryDrawer } from './LaboratoryDrawer';
import { LayoutEditorModal } from './LayoutEditorModal';
import { MagicItemsDrawer } from './MagicItemsDrawer';
import { QuestsDrawer } from './QuestsDrawer';
import { RaidView } from './RaidView';
import { ReplayModal } from './ReplayModal';
import { SeasonPassModal } from './SeasonPassModal';
import { TrainDrawer } from './TrainDrawer';
import { VillageView } from './VillageView';

interface ClashGameProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  mode: 'village' | 'raid' | 'defense';
  setMode: (mode: 'village' | 'raid' | 'defense') => void;
  isNight: boolean;
  backSignal: number;
  openDrawerSignal?: 'quests' | 'army' | 'lab' | null;
  onClearDrawerSignal?: () => void;
  onPushNotification: (title: string, body: string, action?: 'village' | 'quests' | 'army') => void;
  onLogActivity: (kind: ActivityKind, title: string, detail: string) => void;
  onShareReplayToClan: (replay: BattleReplay) => void;
  onSaveBattlePhoto?: (card: BattlePhotoCard) => void;
  onNotify: (msg: string) => void;
}

export function ClashGame({
  state,
  setState,
  mode,
  setMode,
  isNight,
  backSignal,
  openDrawerSignal,
  onClearDrawerSignal,
  onPushNotification,
  onLogActivity,
  onShareReplayToClan,
  onSaveBattlePhoto,
  onNotify,
}: ClashGameProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [selectedObstacleId, setSelectedObstacleId] = useState<string | null>(null);
  const [placingType, setPlacingType] = useState<BuildingType | null>(null);
  const [movingBuildingId, setMovingBuildingId] = useState<string | null>(null);
  const [buildShopOpen, setBuildShopOpen] = useState(false);
  const [trainOpen, setTrainOpen] = useState(false);
  const [trainInitialTab, setTrainInitialTab] = useState<'army' | 'spells' | 'siege' | 'lab' | 'gear'>('army');
  const [labOpen, setLabOpen] = useState(false);
  const [magicOpen, setMagicOpen] = useState(false);
  const [questsOpen, setQuestsOpen] = useState(false);
  const [seasonPassOpen, setSeasonPassOpen] = useState(false);
  const [clanGamesOpen, setClanGamesOpen] = useState(false);
  const [warOpen, setWarOpen] = useState(false);
  const [capitalOpen, setCapitalOpen] = useState(false);
  const [clanCastleOpen, setClanCastleOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [campaignOpen, setCampaignOpen] = useState(false);
  const [wallPaintActive, setWallPaintActive] = useState(false);
  const [activeWarTarget, setActiveWarTarget] = useState<WarTargetSlot | null>(null);
  const [activeCampaignStage, setActiveCampaignStage] = useState<GoblinStage | null>(null);
  const [activeCapitalDistrict, setActiveCapitalDistrict] = useState<ClanCapitalDistrictId | null>(null);
  const [watchingReplay, setWatchingReplay] = useState<BattleReplay | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Open requested drawer from Android heads-up notifications
  useEffect(() => {
    if (!openDrawerSignal) return;
    if (openDrawerSignal === 'quests') setQuestsOpen(true);
    if (openDrawerSignal === 'army') setTrainOpen(true);
    if (openDrawerSignal === 'lab') setLabOpen(true);
    onClearDrawerSignal?.();
  }, [openDrawerSignal, onClearDrawerSignal]);

  // Respond to Android hardware Back button
  useEffect(() => {
    if (backSignal === 0) return;
    if (buildShopOpen) setBuildShopOpen(false);
    else if (trainOpen) setTrainOpen(false);
    else if (labOpen) setLabOpen(false);
    else if (magicOpen) setMagicOpen(false);
    else if (questsOpen) setQuestsOpen(false);
    else if (seasonPassOpen) setSeasonPassOpen(false);
    else if (clanGamesOpen) setClanGamesOpen(false);
    else if (warOpen) setWarOpen(false);
    else if (capitalOpen) setCapitalOpen(false);
    else if (clanCastleOpen) setClanCastleOpen(false);
    else if (watchingReplay) setWatchingReplay(null);
    else if (campaignOpen) setCampaignOpen(false);
    else if (layoutOpen) setLayoutOpen(false);
    else if (placingType || movingBuildingId || wallPaintActive) {
      setPlacingType(null);
      setMovingBuildingId(null);
      setWallPaintActive(false);
    } else if (selectedBuildingId || selectedObstacleId) {
      setSelectedBuildingId(null);
      setSelectedObstacleId(null);
    } else if (mode === 'raid' || mode === 'defense') {
      setActiveWarTarget(null);
      setActiveCampaignStage(null);
      setActiveCapitalDistrict(null);
      setMode('village');
    }
  }, [backSignal]);

  const spawnFloatAt = (x: number, y: number, w: number, h: number, text: string, color: string) => {
    const ft: FloatingText = {
      id: `ft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: ((x + w / 2) / GRID_COLS) * 100,
      y: ((y + 0.1) / GRID_ROWS) * 100,
      text,
      color,
      createdAt: Date.now(),
    };
    setFloatingTexts((prev) => [...prev.slice(-20), ft]);
  };

  // Continuous village simulation loop
  useEffect(() => {
    let lastTick = Date.now();
    const id = window.setInterval(() => {
      const current = Date.now();
      const dtSec = Math.max(0.05, Math.min(5, (current - lastTick) / 1000));
      lastTick = current;
      setNowMs(current);

      const snap = stateRef.current;
      const finishedBuild = snap.buildings.find((b) => b.buildEndsAt !== null && b.buildEndsAt <= current);
      const completedBuildName = finishedBuild ? BUILDING_DEFS[finishedBuild.type].name : null;
      const trainedDoneCount = snap.trainingQueue.filter((item) => item.endsAt <= current).length;
      const finishedResearch =
        snap.activeResearch && snap.activeResearch.endsAt <= current ? snap.activeResearch : null;
      const prepExpired =
        snap.warLeague.status === 'prep' &&
        snap.warLeague.prepEndsAt !== null &&
        snap.warLeague.prepEndsAt !== undefined &&
        snap.warLeague.prepEndsAt <= current;
      const prepRivalName = prepExpired ? snap.warLeague.rivalClan?.name ?? 'Rəqib klan' : null;

      setState((prev) => {
        let changed = false;

        const nextBuildings = prev.buildings.map((b) => {
          let nextB = b;

          if (b.buildEndsAt !== null && b.buildEndsAt <= current) {
            changed = true;
            nextB = {
              ...nextB,
              buildEndsAt: null,
              level: b.isNewBuild ? b.level : b.level + 1,
              isNewBuild: false,
            };
          }

          if (
            (nextB.type === 'gold_mine' ||
              nextB.type === 'elixir_collector' ||
              nextB.type === 'dark_elixir_drill') &&
            !nextB.buildEndsAt
          ) {
            const boostMult =
              prev.magicBoosts.resourceBoostEndsAt && prev.magicBoosts.resourceBoostEndsAt > current
                ? RESOURCE_POTION_MULTIPLIER
                : 1;
            const ratePerSec = (getCollectorRatePerMinute(nextB.type, nextB.level) * boostMult) / 60;
            const cap = getCollectorCapacity(nextB.type, nextB.level);
            if (nextB.storedResource < cap) {
              changed = true;
              nextB = {
                ...nextB,
                storedResource: Math.min(cap, nextB.storedResource + ratePerSec * dtSec),
              };
            }
          }

          return nextB;
        });

        let nextGold = prev.gold;
        let nextElixir = prev.elixir;
        let nextDark = prev.darkElixir;
        let nextDaily = prev.dailyQuests;
        let nextClanGames = prev.clanGames;
        let finalBuildings = nextBuildings;

        if (prev.autoCollectEnabled) {
          const caps = getResourceCapacities(nextBuildings);
          let autoCollectedSum = 0;
          let autoGoldSum = 0;
          let autoElixirSum = 0;
          finalBuildings = nextBuildings.map((b) => {
            if (b.buildEndsAt || b.storedResource < 1) return b;
            if (b.type === 'gold_mine') {
              const take = Math.min(Math.max(0, caps.maxGold - nextGold), Math.floor(b.storedResource));
              if (take > 0) {
                nextGold += take;
                autoCollectedSum += take;
                autoGoldSum += take;
                changed = true;
                return { ...b, storedResource: b.storedResource - take };
              }
            }
            if (b.type === 'elixir_collector') {
              const take = Math.min(Math.max(0, caps.maxElixir - nextElixir), Math.floor(b.storedResource));
              if (take > 0) {
                nextElixir += take;
                autoCollectedSum += take;
                autoElixirSum += take;
                changed = true;
                return { ...b, storedResource: b.storedResource - take };
              }
            }
            if (b.type === 'dark_elixir_drill') {
              const take = Math.min(Math.max(0, caps.maxDarkElixir - nextDark), Math.floor(b.storedResource));
              if (take > 0) {
                nextDark += take;
                changed = true;
                return { ...b, storedResource: b.storedResource - take };
              }
            }
            return b;
          });
          if (autoCollectedSum > 0) {
            nextDaily = {
              ...nextDaily,
              resourcesCollected: nextDaily.resourcesCollected + autoCollectedSum,
            };
            nextClanGames = advanceClanGamesProgress(nextClanGames, {
              gold_loot: autoGoldSum,
              elixir_loot: autoElixirSum,
            });
          }
        }

        let nextArmy = prev.army;
        let nextQueue = prev.trainingQueue;

        if (prev.trainingQueue.length > 0) {
          const completed = prev.trainingQueue.filter((item) => item.endsAt <= current);
          if (completed.length > 0) {
            changed = true;
            nextArmy = { ...prev.army };
            for (const c of completed) {
              nextArmy[c.type] = (nextArmy[c.type] || 0) + 1;
            }
            nextQueue = prev.trainingQueue.filter((item) => item.endsAt > current);
            nextDaily = {
              ...nextDaily,
              troopsTrained: nextDaily.troopsTrained + completed.length,
            };
            nextClanGames = advanceClanGamesProgress(nextClanGames, {
              troops_trained: completed.length,
            });
          }
        }

        let nextTroopLevels = prev.troopLevels;
        let nextSpellLevels = prev.spellLevels;
        let nextSiegeLevels = prev.siegeLevels ?? createInitialSiegeLevels();
        let nextActiveResearch = prev.activeResearch;
        if (prev.activeResearch && prev.activeResearch.endsAt <= current) {
          changed = true;
          const done = prev.activeResearch;
          if (done.kind === 'troop') {
            const tKey = done.type as TroopType;
            nextTroopLevels = {
              ...prev.troopLevels,
              [tKey]: Math.min(5, (prev.troopLevels[tKey] || 1) + 1),
            };
          } else if (done.kind === 'siege') {
            const sgKey = done.type as SiegeMachineType;
            nextSiegeLevels = {
              ...nextSiegeLevels,
              [sgKey]: Math.min(4, (nextSiegeLevels[sgKey] || 1) + 1),
            };
          } else {
            const sKey = done.type as SpellType;
            nextSpellLevels = {
              ...prev.spellLevels,
              [sKey]: Math.min(5, (prev.spellLevels?.[sKey] || 1) + 1),
            };
          }
          nextActiveResearch = null;
        }

        let nextWarLeague = prev.warLeague;
        if (
          prev.warLeague.status === 'prep' &&
          prev.warLeague.prepEndsAt !== null &&
          prev.warLeague.prepEndsAt !== undefined &&
          prev.warLeague.prepEndsAt <= current
        ) {
          changed = true;
          nextWarLeague = {
            ...prev.warLeague,
            status: 'active',
            prepEndsAt: null,
          };
        }

        if (!changed) return prev;
        return {
          ...prev,
          gold: nextGold,
          elixir: nextElixir,
          darkElixir: nextDark,
          buildings: finalBuildings,
          army: nextArmy,
          trainingQueue: nextQueue,
          troopLevels: nextTroopLevels,
          spellLevels: nextSpellLevels,
          siegeLevels: nextSiegeLevels,
          activeResearch: nextActiveResearch,
          dailyQuests: nextDaily,
          clanGames: nextClanGames,
          warLeague: nextWarLeague,
        };
      });

      if (completedBuildName) {
        sound.playUpgradeComplete();
        onPushNotification('İnşaat tamamlandı!', `${completedBuildName} artıq hazırdır.`, 'village');
      } else if (finishedResearch) {
        sound.playUpgradeComplete();
        const rName =
          finishedResearch.kind === 'troop'
            ? TROOP_DEFS[finishedResearch.type as TroopType].name
            : finishedResearch.kind === 'siege'
            ? SIEGE_DEFS[finishedResearch.type as SiegeMachineType].name
            : SPELL_DEFS[finishedResearch.type as SpellType].name;
        const rLevel =
          finishedResearch.kind === 'troop'
            ? Math.min(5, (snap.troopLevels[finishedResearch.type as TroopType] || 1) + 1)
            : finishedResearch.kind === 'siege'
            ? Math.min(4, (snap.siegeLevels?.[finishedResearch.type as SiegeMachineType] || 1) + 1)
            : Math.min(5, (snap.spellLevels?.[finishedResearch.type as SpellType] || 1) + 1);
        onPushNotification(
          'Tədqiqat tamamlandı!',
          `${rName} Sv. ${rLevel} səviyyəsinə çatdı.`,
          'army'
        );
        onLogActivity('army', 'Laboratoriya tədqiqatı bitdi', `${rName} Sv. ${rLevel}`);
      } else if (trainedDoneCount > 0) {
        sound.playTrain();
      }
      if (prepExpired && prepRivalName) {
        sound.playOpenApp();
        onPushNotification('Döyüş Günü başladı!', `${prepRivalName} ilə hücumlar açıldı.`, 'village');
        onLogActivity('war', 'Döyüş Günü başladı', `${prepRivalName} qarşısında 3 hücum hazırdır.`);
      }

      setFloatingTexts((prevFloats) => prevFloats.filter((f) => current - f.createdAt < 950));
    }, 500);

    return () => window.clearInterval(id);
  }, [setState, onPushNotification, onLogActivity]);

  const buildersBusy = state.buildings.filter((b) => b.buildEndsAt !== null).length;
  const buildersTotal = getBuilderCapacity(state.buildings);

  const questAlertCount =
    (state.starBonusStars >= 5 ? 1 : 0) +
    DAILY_QUEST_DEFS.filter(
      (q) => !state.dailyQuests.claimedIds.includes(q.id) && q.getValue(state) >= q.target
    ).length +
    ACHIEVEMENT_DEFS.filter(
      (a) => !state.stats.claimedAchievements.includes(a.id) && a.getValue(state) >= a.target
    ).length;

  const handleCollectBuilding = (id: string) => {
    const prev = stateRef.current;
    const target = prev.buildings.find((b) => b.id === id);
    if (!target || target.storedResource < 1) return;
    const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
    const amount = Math.floor(target.storedResource);
    const def = BUILDING_DEFS[target.type];

    if (target.type === 'gold_mine') {
      const gained = Math.min(Math.max(0, maxGold - prev.gold), amount);
      if (gained <= 0) {
        sound.playError();
        onNotify('Qızıl anbarı doludur!');
        return;
      }
      sound.playCoin();
      spawnFloatAt(target.x, target.y, def.width, def.height, `+${formatNumber(gained)}`, '#fde047');
      setState((curr) => {
        const curTarget = curr.buildings.find((b) => b.id === id);
        if (!curTarget || curTarget.storedResource < 1) return curr;
        const caps = getResourceCapacities(curr.buildings);
        const take = Math.min(Math.max(0, caps.maxGold - curr.gold), Math.floor(curTarget.storedResource));
        if (take <= 0) return curr;
        return {
          ...curr,
          gold: curr.gold + take,
          dailyQuests: {
            ...curr.dailyQuests,
            resourcesCollected: curr.dailyQuests.resourcesCollected + take,
          },
          clanGames: advanceClanGamesProgress(curr.clanGames, { gold_loot: take }),
          buildings: curr.buildings.map((b) =>
            b.id === id ? { ...b, storedResource: b.storedResource - take } : b
          ),
        };
      });
      return;
    }

    if (target.type === 'elixir_collector') {
      const gained = Math.min(Math.max(0, maxElixir - prev.elixir), amount);
      if (gained <= 0) {
        sound.playError();
        onNotify('Eliksir anbarı doludur!');
        return;
      }
      sound.playElixir();
      spawnFloatAt(target.x, target.y, def.width, def.height, `+${formatNumber(gained)}`, '#f0abfc');
      setState((curr) => {
        const curTarget = curr.buildings.find((b) => b.id === id);
        if (!curTarget || curTarget.storedResource < 1) return curr;
        const caps = getResourceCapacities(curr.buildings);
        const take = Math.min(Math.max(0, caps.maxElixir - curr.elixir), Math.floor(curTarget.storedResource));
        if (take <= 0) return curr;
        return {
          ...curr,
          elixir: curr.elixir + take,
          dailyQuests: {
            ...curr.dailyQuests,
            resourcesCollected: curr.dailyQuests.resourcesCollected + take,
          },
          clanGames: advanceClanGamesProgress(curr.clanGames, { elixir_loot: take }),
          buildings: curr.buildings.map((b) =>
            b.id === id ? { ...b, storedResource: b.storedResource - take } : b
          ),
        };
      });
    }
    if (target.type === 'dark_elixir_drill') {
      const { maxDarkElixir } = getResourceCapacities(prev.buildings);
      const gained = Math.min(Math.max(0, maxDarkElixir - prev.darkElixir), amount);
      if (gained <= 0) {
        sound.playError();
        onNotify('Qara Eliksir anbarı doludur!');
        return;
      }
      sound.playElixir();
      spawnFloatAt(target.x, target.y, def.width, def.height, `+${formatNumber(gained)}`, '#c084fc');
      setState((curr) => {
        const curTarget = curr.buildings.find((b) => b.id === id);
        if (!curTarget || curTarget.storedResource < 1) return curr;
        const caps = getResourceCapacities(curr.buildings);
        const take = Math.min(
          Math.max(0, caps.maxDarkElixir - curr.darkElixir),
          Math.floor(curTarget.storedResource)
        );
        if (take <= 0) return curr;
        return {
          ...curr,
          darkElixir: curr.darkElixir + take,
          buildings: curr.buildings.map((b) =>
            b.id === id ? { ...b, storedResource: b.storedResource - take } : b
          ),
        };
      });
    }
  };

  const handleCollectAll = () => {
    const prev = stateRef.current;
    const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(prev.buildings);
    let nextGold = prev.gold;
    let nextElixir = prev.elixir;
    let nextDark = prev.darkElixir;
    let goldGained = 0;
    let elixirGained = 0;
    let darkGained = 0;
    const floats: Array<{ x: number; y: number; text: string; color: string }> = [];

    const nextBuildings = prev.buildings.map((b) => {
      if (b.type === 'gold_mine' && b.storedResource >= 1) {
        const take = Math.min(Math.max(0, maxGold - nextGold), Math.floor(b.storedResource));
        if (take > 0) {
          nextGold += take;
          goldGained += take;
          floats.push({ x: b.x, y: b.y, text: `+${formatNumber(take)}`, color: '#fde047' });
          return { ...b, storedResource: b.storedResource - take };
        }
      }
      if (b.type === 'elixir_collector' && b.storedResource >= 1) {
        const take = Math.min(Math.max(0, maxElixir - nextElixir), Math.floor(b.storedResource));
        if (take > 0) {
          nextElixir += take;
          elixirGained += take;
          floats.push({ x: b.x, y: b.y, text: `+${formatNumber(take)}`, color: '#f0abfc' });
          return { ...b, storedResource: b.storedResource - take };
        }
      }
      if (b.type === 'dark_elixir_drill' && b.storedResource >= 1) {
        const take = Math.min(Math.max(0, maxDarkElixir - nextDark), Math.floor(b.storedResource));
        if (take > 0) {
          nextDark += take;
          darkGained += take;
          floats.push({ x: b.x, y: b.y, text: `+${formatNumber(take)}`, color: '#c084fc' });
          return { ...b, storedResource: b.storedResource - take };
        }
      }
      return b;
    });

    if (goldGained === 0 && elixirGained === 0 && darkGained === 0) {
      sound.playError();
      onNotify('Anbarlar doludur və ya yığılacaq resurs yoxdur.');
      return;
    }

    const nextState: GameState = {
      ...prev,
      gold: nextGold,
      elixir: nextElixir,
      darkElixir: nextDark,
      dailyQuests: {
        ...prev.dailyQuests,
        resourcesCollected: prev.dailyQuests.resourcesCollected + goldGained + elixirGained,
      },
      clanGames: advanceClanGamesProgress(prev.clanGames, {
        gold_loot: goldGained,
        elixir_loot: elixirGained,
      }),
      buildings: nextBuildings,
    };
    stateRef.current = nextState;
    setState(nextState);

    for (const fl of floats) {
      spawnFloatAt(fl.x, fl.y, 1, 1, fl.text, fl.color);
    }
    if (goldGained >= elixirGained) sound.playCoin();
    else sound.playElixir();
    const darkNote = darkGained > 0 ? ` · +${formatNumber(darkGained)} qara` : '';
    onLogActivity('loot', 'Resurs yığıldı', `+${formatNumber(goldGained)} qızıl · +${formatNumber(elixirGained)} eliksir${darkNote}`);
    onNotify(`Yığıldı: +${formatNumber(goldGained)} qızıl · +${formatNumber(elixirGained)} eliksir${darkNote}`);
  };

  const handlePlaceAt = (x: number, y: number) => {
    if (!placingType) return;
    const def = BUILDING_DEFS[placingType];
    if (!canPlaceBuildingAt(state.buildings, state.obstacles, placingType, x, y)) {
      sound.playError();
      onNotify('Bu xanə məşğuldur və ya kənara çıxır.');
      return;
    }

    const cost = getBuildingUpgradeCost(placingType, 1);
    const buildTime = getBuildingBuildTime(placingType, 1);

    if (buildersBusy >= buildersTotal) {
      sound.playError();
      onNotify('Bütün inşaatçılar məşğuldur.');
      return;
    }

    const canAfford = def.costResource === 'gold' ? state.gold >= cost : state.elixir >= cost;
    if (!canAfford) {
      sound.playError();
      onNotify(def.costResource === 'gold' ? 'Qızılın çatmır!' : 'Eliksirin çatmır!');
      return;
    }

    const newId = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    sound.playBuild();
    spawnFloatAt(x, y, def.width, def.height, def.name, '#a7f3d0');

    setState((prev) => ({
      ...prev,
      gold: def.costResource === 'gold' ? prev.gold - cost : prev.gold,
      elixir: def.costResource === 'elixir' ? prev.elixir - cost : prev.elixir,
      seasonPass: addSeasonPassPoints(prev.seasonPass, 20, 'upgrades'),
      clanGames: advanceClanGamesProgress(prev.clanGames, { upgrades: 1 }),
      stats: { ...prev.stats, totalUpgrades: prev.stats.totalUpgrades + 1 },
      buildings: [
        ...prev.buildings,
        {
          id: newId,
          type: placingType,
          level: 1,
          x,
          y,
          storedResource: 0,
          buildEndsAt: Date.now() + buildTime * 1000,
          isNewBuild: true,
        },
      ],
    }));

    setPlacingType(null);
    setSelectedBuildingId(newId);
    onNotify(`${def.name} tikintisinə başlandı!`);
  };

  const handleMoveAt = (id: string, x: number, y: number) => {
    const b = state.buildings.find((item) => item.id === id);
    if (!b) return;
    if (!canPlaceBuildingAt(state.buildings, state.obstacles, b.type, x, y, id)) {
      sound.playError();
      onNotify('Bu yer məşğuldur.');
      return;
    }
    sound.playTap();
    setState((prev) => ({
      ...prev,
      buildings: prev.buildings.map((item) => (item.id === id ? { ...item, x, y } : item)),
    }));
    setMovingBuildingId(null);
    setSelectedBuildingId(id);
  };

  const handleUpgradeBuilding = (id: string) => {
    const b = state.buildings.find((item) => item.id === id);
    if (!b || b.buildEndsAt) return;
    const def = BUILDING_DEFS[b.type];
    if (b.level >= def.maxLevel) return;
    if (buildersBusy >= buildersTotal) {
      sound.playError();
      onNotify('Bütün inşaatçılar məşğuldur.');
      return;
    }
    const cost = getBuildingUpgradeCost(b.type, b.level + 1);
    const time = getBuildingBuildTime(b.type, b.level + 1);
    const canAfford = def.costResource === 'gold' ? state.gold >= cost : state.elixir >= cost;
    if (!canAfford) {
      sound.playError();
      onNotify(def.costResource === 'gold' ? 'Qızılın çatmır!' : 'Eliksirin çatmır!');
      return;
    }

    sound.playBuild();
    spawnFloatAt(b.x, b.y, def.width, def.height, `Sv. ${b.level + 1}...`, '#fde047');

    setState((prev) => ({
      ...prev,
      gold: def.costResource === 'gold' ? prev.gold - cost : prev.gold,
      elixir: def.costResource === 'elixir' ? prev.elixir - cost : prev.elixir,
      seasonPass: addSeasonPassPoints(prev.seasonPass, 20, 'upgrades'),
      clanGames: advanceClanGamesProgress(prev.clanGames, { upgrades: 1 }),
      stats: { ...prev.stats, totalUpgrades: prev.stats.totalUpgrades + 1 },
      buildings: prev.buildings.map((item) =>
        item.id === id
          ? { ...item, buildEndsAt: Date.now() + time * 1000, isNewBuild: false }
          : item
      ),
    }));
    onNotify(`${def.name} təkmilləşdirilir!`);
  };

  const handleUpgradeNextAffordable = () => {
    const prev = stateRef.current;
    const busy = prev.buildings.filter((b) => b.buildEndsAt !== null).length;
    const total = getBuilderCapacity(prev.buildings);
    if (busy >= total) {
      sound.playError();
      onNotify('Bütün inşaatçılar məşğuldur.');
      return;
    }
    const candidates = prev.buildings
      .filter((b) => b.type !== 'wall' && !b.buildEndsAt && b.level < BUILDING_DEFS[b.type].maxLevel)
      .map((b) => {
        const def = BUILDING_DEFS[b.type];
        const cost = getBuildingUpgradeCost(b.type, b.level + 1);
        const canAfford = def.costResource === 'gold' ? prev.gold >= cost : prev.elixir >= cost;
        return { building: b, cost, canAfford };
      })
      .filter((item) => item.canAfford)
      .sort((a, b) => a.building.level - b.building.level || a.cost - b.cost);

    if (candidates.length === 0) {
      sound.playError();
      onNotify('Hazırda gücləndirməyə uyğun ucuz bina yoxdur.');
      return;
    }
    const chosen = candidates[0].building;
    setSelectedObstacleId(null);
    setSelectedBuildingId(chosen.id);
    handleUpgradeBuilding(chosen.id);
  };

  const handleUpgradeWallWithRing = (targetBuildingId?: string) => {
    const prev = stateRef.current;
    if ((prev.magicItems.wall_ring || 0) <= 0) {
      sound.playError();
      onNotify('Divar Üzüyün qalmayıb. Klan Oyunları və ya Liqadan qazan!');
      return;
    }
    const wallMaxLv = BUILDING_DEFS.wall.maxLevel;
    const targetWall =
      (targetBuildingId
        ? prev.buildings.find(
            (b) => b.id === targetBuildingId && b.type === 'wall' && !b.buildEndsAt && b.level < wallMaxLv
          )
        : undefined) ??
      prev.buildings
        .filter((b) => b.type === 'wall' && !b.buildEndsAt && b.level < wallMaxLv)
        .sort((a, b) => a.level - b.level)[0];

    if (!targetWall) {
      sound.playError();
      onNotify('Təkmilləşdiriləcək divar yoxdur!');
      return;
    }

    const nextLv = targetWall.level + 1;
    sound.playUpgradeComplete();
    spawnFloatAt(targetWall.x, targetWall.y, 1, 1, `Üzük Sv.${nextLv}`, '#fb923c');
    setState((curr) => {
      if ((curr.magicItems.wall_ring || 0) <= 0) return curr;
      return {
        ...curr,
        magicItems: {
          ...curr.magicItems,
          wall_ring: Math.max(0, (curr.magicItems.wall_ring || 0) - 1),
        },
        seasonPass: addSeasonPassPoints(curr.seasonPass, 20, 'upgrades'),
        clanGames: advanceClanGamesProgress(curr.clanGames, { upgrades: 1 }),
        stats: { ...curr.stats, totalUpgrades: curr.stats.totalUpgrades + 1 },
        buildings: curr.buildings.map((b) =>
          b.id === targetWall.id ? { ...b, level: nextLv } : b
        ),
      };
    });
    onLogActivity('magic', 'Divar Üzüyü işlədildi', `Divar Sv. ${nextLv} səviyyəsinə yüksəldi.`);
    onNotify(`Divar Üzüyü ilə divar Sv. ${nextLv} oldu!`);
  };

  const handleFinishBuildWithGems = (id: string) => {
    const b = state.buildings.find((item) => item.id === id);
    if (!b || !b.buildEndsAt) return;
    const gemCost = getGemCostForSeconds(Math.max(0, (b.buildEndsAt - Date.now()) / 1000));
    if (state.gems < gemCost) {
      sound.playError();
      onNotify('Daşın çatmır!');
      return;
    }
    const def = BUILDING_DEFS[b.type];
    sound.playUpgradeComplete();
    spawnFloatAt(b.x, b.y, def.width, def.height, 'Hazırdır!', '#6ee7b7');
    setState((prev) => ({
      ...prev,
      gems: prev.gems - gemCost,
      buildings: prev.buildings.map((item) =>
        item.id === id
          ? { ...item, buildEndsAt: null, level: item.isNewBuild ? item.level : item.level + 1, isNewBuild: false }
          : item
      ),
    }));
  };

  const handleDemolishBuilding = (id: string) => {
    const b = state.buildings.find((item) => item.id === id);
    if (!b || b.type === 'town_hall') return;
    const def = BUILDING_DEFS[b.type];
    const refund = Math.round(getBuildingUpgradeCost(b.type, b.level) * 0.5);
    const { maxGold, maxElixir } = getResourceCapacities(state.buildings.filter((x) => x.id !== id));

    sound.playTap();
    setSelectedBuildingId(null);
    setState((prev) => ({
      ...prev,
      gold: def.costResource === 'gold' ? Math.min(maxGold, prev.gold + refund) : prev.gold,
      elixir: def.costResource === 'elixir' ? Math.min(maxElixir, prev.elixir + refund) : prev.elixir,
      buildings: prev.buildings.filter((item) => item.id !== id),
    }));
    onNotify(`${def.name} söküldü (+${formatNumber(refund)})`);
  };

  const handleClearObstacle = (id: string) => {
    const obs = state.obstacles.find((o) => o.id === id);
    if (!obs) return;
    const canAfford = obs.clearResource === 'gold' ? state.gold >= obs.clearCost : state.elixir >= obs.clearCost;
    if (!canAfford) {
      sound.playError();
      onNotify(obs.clearResource === 'gold' ? 'Qızılın çatmır!' : 'Eliksirin çatmır!');
      return;
    }

    sound.playGem();
    spawnFloatAt(obs.x, obs.y, 1, 1, `+${obs.gemReward} daş`, '#6ee7b7');
    setSelectedObstacleId(null);
    setState((prev) => ({
      ...prev,
      gold: obs.clearResource === 'gold' ? prev.gold - obs.clearCost : prev.gold,
      elixir: obs.clearResource === 'elixir' ? prev.elixir - obs.clearCost : prev.elixir,
      gems: prev.gems + obs.gemReward,
      clanGames: advanceClanGamesProgress(prev.clanGames, { obstacles: 1 }),
      stats: { ...prev.stats, obstaclesCleared: prev.stats.obstaclesCleared + 1 },
      obstacles: prev.obstacles.filter((o) => o.id !== id),
    }));
    onNotify(`Təmizləndi! +${obs.gemReward} bonus daş qazandın!`);
  };

  const handleTrainTroop = (type: TroopType, count = 1) => {
    const prev = stateRef.current;
    const cap = getArmyCapacity(prev.buildings);
    const now = Date.now();
    const boostActive = Boolean(
      prev.magicBoosts.trainingBoostEndsAt && prev.magicBoosts.trainingBoostEndsAt > now
    );
    const speedMult =
      getTrainingSpeedMultiplier(prev.buildings) * (boostActive ? TRAINING_POTION_MULTIPLIER : 1);
    const def = TROOP_DEFS[type];
    const effectiveTimeMs = Math.max(500, (def.trainTime / speedMult) * 1000);

    let used = getArmyUsed(prev.army, prev.trainingQueue);
    let elixir = prev.elixir;
    let darkElixir = prev.darkElixir;
    const isDarkTroop = Boolean(def.darkElixirCost && def.darkElixirCost > 0);
    const unitCost = isDarkTroop ? def.darkElixirCost! : def.elixirCost;
    const newItems = [...prev.trainingQueue];
    let added = 0;

    for (let i = 0; i < count; i++) {
      const canAfford = isDarkTroop ? darkElixir >= unitCost : elixir >= unitCost;
      if (used + def.housing > cap || !canAfford) break;
      const baseStart = newItems.length > 0 ? newItems[newItems.length - 1].endsAt : Date.now();
      newItems.push({
        id: `tq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${i}`,
        type,
        startedAt: baseStart,
        endsAt: baseStart + effectiveTimeMs,
      });
      used += def.housing;
      if (isDarkTroop) darkElixir -= unitCost;
      else elixir -= unitCost;
      added += 1;
    }

    if (added === 0) {
      sound.playError();
      onNotify(
        used + def.housing > cap
          ? 'Ordu Düşərgəsi doludur!'
          : isDarkTroop
          ? 'Qara Eliksirin çatmır!'
          : 'Eliksirin çatmır!'
      );
      return;
    }

    sound.playTrain();
    const nextState: GameState = { ...prev, elixir, darkElixir, trainingQueue: newItems };
    stateRef.current = nextState;
    setState(nextState);
  };

  const handleCraftSpell = (type: SpellType) => {
    const def = SPELL_DEFS[type];
    const total = getTotalSpellsCount(state.spells);
    if (total >= MAX_SPELLS_CAPACITY) {
      sound.playError();
      onNotify('İksir anbarı doludur!');
      return;
    }
    if (state.elixir < def.elixirCost) {
      sound.playError();
      onNotify('Eliksirin çatmır!');
      return;
    }
    sound.playElixir();
    setState((prev) => ({
      ...prev,
      elixir: prev.elixir - def.elixirCost,
      spells: { ...prev.spells, [type]: (prev.spells[type] || 0) + 1 },
    }));
    onNotify(`${def.name} hazırlandı!`);
  };

  const handleCraftSiege = (type: SiegeMachineType) => {
    const prev = stateRef.current;
    const def = SIEGE_DEFS[type];
    const wsLv = getWorkshopLevel(prev.buildings);
    const wsBuilding = prev.buildings.find((b) => b.type === 'workshop');
    if (wsLv === 0 || wsBuilding?.buildEndsAt) {
      sound.playError();
      onNotify('Əvvəlcə Mühasirə Emalatxanasını tamamla!');
      return;
    }
    if (wsLv < def.unlockWorkshopLevel) {
      sound.playError();
      onNotify(`${def.name} üçün Emalatxana Sv. ${def.unlockWorkshopLevel} lazımdır!`);
      return;
    }
    const curSieges = prev.siegeMachines ?? createInitialSieges();
    if (getTotalSiegesCount(curSieges) >= MAX_SIEGE_CAPACITY) {
      sound.playError();
      onNotify('Mühasirə anbarı doludur (maks. 3)!');
      return;
    }
    if (prev.elixir < def.elixirCost) {
      sound.playError();
      onNotify('Eliksirin çatmır!');
      return;
    }
    sound.playBuild();
    setState((curr) => {
      const baseSieges = curr.siegeMachines ?? createInitialSieges();
      if (curr.elixir < def.elixirCost || getTotalSiegesCount(baseSieges) >= MAX_SIEGE_CAPACITY) {
        return curr;
      }
      return {
        ...curr,
        elixir: curr.elixir - def.elixirCost,
        siegeMachines: {
          ...baseSieges,
          [type]: (baseSieges[type] || 0) + 1,
        },
      };
    });
    onLogActivity('army', 'Mühasirə Maşını hazırlandı', `${def.name} döyüşə hazırdır.`);
    onNotify(`${def.name} hazırlandı!`);
  };

  const handleStartResearch = (
    kind: 'troop' | 'spell' | 'siege',
    type: TroopType | SpellType | SiegeMachineType
  ) => {
    const prev = stateRef.current;
    const labLevel = getLaboratoryLevel(prev.buildings);
    const labBuilding = prev.buildings.find((b) => b.type === 'laboratory');
    if (labLevel === 0 || labBuilding?.buildEndsAt) {
      sound.playError();
      onNotify('Əvvəlcə Laboratoriya inşa et və ya tamamlanmasını gözlə!');
      return;
    }
    if (prev.activeResearch) {
      sound.playError();
      onNotify('Laboratoriyada artıq tədqiqat gedir!');
      return;
    }

    const thLevel = getTownHallLevel(prev.buildings);
    const maxUpgradeLv = Math.min(5, Math.min(thLevel, labLevel + 2));
    const speedMult = getLaboratorySpeedMultiplier(prev.buildings);

    if (kind === 'troop') {
      const troopType = type as TroopType;
      const lv = prev.troopLevels[troopType] || 1;
      if (lv >= maxUpgradeLv) return;
      const stats = getTroopScaledStats(troopType, lv);
      if (stats.isDark) {
        if (prev.darkElixir < stats.upgradeCost) {
          sound.playError();
          onNotify('Qara Eliksirin çatmır!');
          return;
        }
      } else if (prev.elixir < stats.upgradeCost) {
        sound.playError();
        onNotify('Eliksirin çatmır!');
        return;
      }
      const durationMs = Math.max(4000, Math.round((stats.researchTimeSec / speedMult) * 1000));
      const now = Date.now();
      sound.playBuild();
      setState((curr) => ({
        ...curr,
        elixir: stats.isDark ? curr.elixir : curr.elixir - stats.upgradeCost,
        darkElixir: stats.isDark ? curr.darkElixir - stats.upgradeCost : curr.darkElixir,
        activeResearch: {
          kind: 'troop',
          type: troopType,
          startedAt: now,
          endsAt: now + durationMs,
        },
      }));
      onNotify(`${TROOP_DEFS[troopType].name} Sv. ${lv + 1} tədqiqatı başladı!`);
      return;
    }

    if (kind === 'siege') {
      const siegeType = type as SiegeMachineType;
      const lv = prev.siegeLevels?.[siegeType] || 1;
      if (lv >= Math.min(4, maxUpgradeLv)) return;
      const stats = getSiegeScaledStats(siegeType, lv);
      if (prev.elixir < stats.upgradeCost) {
        sound.playError();
        onNotify('Eliksirin çatmır!');
        return;
      }
      const durationMs = Math.max(4000, Math.round((stats.researchTimeSec / speedMult) * 1000));
      const now = Date.now();
      sound.playBuild();
      setState((curr) => ({
        ...curr,
        elixir: curr.elixir - stats.upgradeCost,
        activeResearch: {
          kind: 'siege',
          type: siegeType,
          startedAt: now,
          endsAt: now + durationMs,
        },
      }));
      onNotify(`${SIEGE_DEFS[siegeType].name} Sv. ${lv + 1} tədqiqatı başladı!`);
      return;
    }

    const spellType = type as SpellType;
    const lv = prev.spellLevels?.[spellType] || 1;
    if (lv >= maxUpgradeLv) return;
    const stats = getSpellScaledStats(spellType, lv);
    if (prev.elixir < stats.upgradeCost) {
      sound.playError();
      onNotify('Eliksirin çatmır!');
      return;
    }
    const durationMs = Math.max(4000, Math.round((stats.researchTimeSec / speedMult) * 1000));
    const now = Date.now();
    sound.playElixir();
    setState((curr) => ({
      ...curr,
      elixir: curr.elixir - stats.upgradeCost,
      activeResearch: {
        kind: 'spell',
        type: spellType,
        startedAt: now,
        endsAt: now + durationMs,
      },
    }));
    onNotify(`${SPELL_DEFS[spellType].name} Sv. ${lv + 1} tədqiqatı başladı!`);
  };

  const handleFinishResearchWithGems = () => {
    const prev = stateRef.current;
    if (!prev.activeResearch) return;
    const remSec = Math.max(0, (prev.activeResearch.endsAt - Date.now()) / 1000);
    const gemCost = getGemCostForSeconds(remSec);
    if (prev.gems < gemCost) {
      sound.playError();
      onNotify('Daşların çatmır!');
      return;
    }
    const done = prev.activeResearch;
    const nextLv =
      done.kind === 'troop'
        ? Math.min(5, (prev.troopLevels[done.type as TroopType] || 1) + 1)
        : done.kind === 'siege'
        ? Math.min(4, (prev.siegeLevels?.[done.type as SiegeMachineType] || 1) + 1)
        : Math.min(5, (prev.spellLevels?.[done.type as SpellType] || 1) + 1);
    sound.playGem();
    setState((curr) => {
      if (!curr.activeResearch) return curr;
      const d = curr.activeResearch;
      const curSiegeLvs = curr.siegeLevels ?? createInitialSiegeLevels();
      return {
        ...curr,
        gems: curr.gems - gemCost,
        troopLevels:
          d.kind === 'troop'
            ? { ...curr.troopLevels, [d.type]: Math.min(5, (curr.troopLevels[d.type as TroopType] || 1) + 1) }
            : curr.troopLevels,
        spellLevels:
          d.kind === 'spell'
            ? { ...curr.spellLevels, [d.type]: Math.min(5, (curr.spellLevels?.[d.type as SpellType] || 1) + 1) }
            : curr.spellLevels,
        siegeLevels:
          d.kind === 'siege'
            ? { ...curSiegeLvs, [d.type]: Math.min(4, (curSiegeLvs[d.type as SiegeMachineType] || 1) + 1) }
            : curSiegeLvs,
        activeResearch: null,
      };
    });
    const rName =
      done.kind === 'troop'
        ? TROOP_DEFS[done.type as TroopType].name
        : done.kind === 'siege'
        ? SIEGE_DEFS[done.type as SiegeMachineType].name
        : SPELL_DEFS[done.type as SpellType].name;
    onLogActivity('army', 'Tədqiqat sürətləndirildi', `${rName} Sv. ${nextLv}`);
    onNotify(`${rName} Sv. ${nextLv} tamamlandı!`);
  };

  const handleActivateSuperTroop = (type: TroopType) => {
    const prev = stateRef.current;
    const labLevel = getLaboratoryLevel(prev.buildings);
    const labBuilding = prev.buildings.find((b) => b.type === 'laboratory');
    if (labLevel === 0 || labBuilding?.buildEndsAt) {
      sound.playError();
      onNotify('Super çevirmə üçün əvvəlcə Laboratoriyanı hazır vəziyyətə gətir!');
      return;
    }

    const thLevel = getTownHallLevel(prev.buildings);
    const baseDef = TROOP_DEFS[type];
    const superDef = SUPER_TROOP_DEFS[type];
    const lv = prev.troopLevels[type] || 1;
    if (thLevel < baseDef.unlockTH) {
      sound.playError();
      onNotify(`${baseDef.name} üçün TH ${baseDef.unlockTH} lazımdır!`);
      return;
    }
    if (lv < superDef.minLevel) {
      sound.playError();
      onNotify(`${superDef.superName} üçün ${baseDef.name} Sv. ${superDef.minLevel} olmalıdır!`);
      return;
    }

    const now = Date.now();
    const alreadyActive = isSuperTroopActive(prev.superTroopBoosts, type, now);
    const activeTypes = getActiveSuperTroopTypes(prev.superTroopBoosts, now);
    if (!alreadyActive && activeTypes.length >= MAX_ACTIVE_SUPER_TROOPS) {
      sound.playError();
      onNotify(`Eyni anda maksimum ${MAX_ACTIVE_SUPER_TROOPS} Super Qoşun aktiv ola bilər!`);
      return;
    }

    if (prev.darkElixir < superDef.darkElixirCost) {
      sound.playError();
      onNotify(`Kifayət qədər Qara Eliksir yoxdur (${superDef.darkElixirCost} lazımdır)!`);
      return;
    }

    const endsAt = now + SUPER_TROOP_DURATION_SEC * 1000;
    sound.playVictory();
    setState((curr) => {
      // Prune expired boosts while setting the new expiry
      const cleaned: Partial<Record<TroopType, number>> = {};
      for (const t of TROOP_ORDER) {
        const exp = curr.superTroopBoosts?.[t];
        if (typeof exp === 'number' && exp > now) cleaned[t] = exp;
      }
      cleaned[type] = endsAt;
      return {
        ...curr,
        darkElixir: curr.darkElixir - superDef.darkElixirCost,
        superTroopBoosts: cleaned,
      };
    });

    const lab = prev.buildings.find((b) => b.type === 'laboratory');
    if (lab) {
      spawnFloatAt(lab.x, lab.y, 3, 3, `${superDef.superName}!`, superDef.accentColor);
    }
    const readyCount = prev.army[type] || 0;
    const convertNote = readyCount > 0 ? ` (${readyCount} əsgər çevrildi!)` : '';
    onLogActivity(
      'army',
      `${superDef.superName} aktivləşdi`,
      `${alreadyActive ? 'Müddət yeniləndi' : '12 dəqiqəlik Super çevirmə'}${convertNote}`
    );
    onNotify(`${superDef.superName} aktivləşdi!${convertNote}`);
  };

  const handleDeactivateSuperTroop = (type: TroopType) => {
    const superDef = SUPER_TROOP_DEFS[type];
    sound.playTap();
    setState((curr) => {
      const next = { ...(curr.superTroopBoosts ?? {}) };
      delete next[type];
      return {
        ...curr,
        superTroopBoosts: next,
      };
    });
    onNotify(`${superDef.superName} çevirməsi dayandırıldı.`);
  };

  const handleToggleInfernoMode = (id: string) => {
    sound.playTap();
    setState((prev) => ({
      ...prev,
      buildings: prev.buildings.map((b) =>
        b.id === id && b.type === 'inferno_tower'
          ? { ...b, infernoMode: (b.infernoMode ?? 'single') === 'single' ? 'multi' : 'single' }
          : b
      ),
    }));
  };

  const handleToggleXbowMode = (id: string) => {
    sound.playTap();
    setState((prev) => ({
      ...prev,
      buildings: prev.buildings.map((b) =>
        b.id === id && b.type === 'x_bow'
          ? { ...b, xbowMode: (b.xbowMode ?? 'air_ground') === 'air_ground' ? 'ground' : 'air_ground' }
          : b
      ),
    }));
  };

  const handleUpgradeKing = () => {
    if (state.kingLevel >= 8) return;
    const cost = getKingStats(state.kingLevel).upgradeGold;
    if (state.gold < cost) {
      sound.playError();
      onNotify('Qızılın çatmır!');
      return;
    }
    sound.playKingAbility();
    setState((prev) => ({
      ...prev,
      gold: prev.gold - cost,
      kingLevel: prev.kingLevel + 1,
    }));
    onLogActivity('army', 'Barbar Kralı gücləndi', `Yeni səviyyə: Sv. ${state.kingLevel + 1}`);
    onNotify(`Barbar Kralı Sv. ${state.kingLevel + 1} oldu!`);
  };

  const handleUpgradeQueen = () => {
    const prev = stateRef.current;
    if (prev.queenLevel >= 8) return;
    const cost = getQueenStats(prev.queenLevel).upgradeDarkElixir;
    if (prev.darkElixir < cost) {
      sound.playError();
      onNotify('Qara Eliksirin çatmır!');
      return;
    }
    sound.playKingAbility();
    setState((curr) => ({
      ...curr,
      darkElixir: curr.darkElixir - cost,
      queenLevel: curr.queenLevel + 1,
    }));
    onLogActivity('army', 'Oxçu Kraliçası gücləndi', `Yeni səviyyə: Sv. ${prev.queenLevel + 1}`);
    onNotify(`Oxçu Kraliçası Sv. ${prev.queenLevel + 1} oldu!`);
  };

  const handleSelectKingSkin = (skinId: KingSkinId) => {
    const prev = stateRef.current;
    const skin = KING_SKINS.find((s) => s.id === skinId);
    if (!skin) return;
    const unlocked = prev.unlockedKingSkins ?? ['classic'];
    if (unlocked.includes(skinId)) {
      sound.playTap();
      setState((curr) => ({ ...curr, kingSkin: skinId }));
      onNotify(`${skin.name} seçildi!`);
      return;
    }
    if (prev.gems < skin.costGems) {
      sound.playError();
      onNotify(`Bu görünüş üçün ${skin.costGems} daş lazımdır!`);
      return;
    }
    sound.playUpgradeComplete();
    setState((curr) => ({
      ...curr,
      gems: curr.gems - skin.costGems,
      kingSkin: skinId,
      unlockedKingSkins: Array.from(new Set([...(curr.unlockedKingSkins ?? ['classic']), skinId])),
    }));
    onLogActivity('army', 'Yeni Kral görünüşü', `${skin.name} açıldı və taxıldı.`);
    onNotify(`${skin.name} açıldı!`);
  };

  const handleSelectQueenSkin = (skinId: QueenSkinId) => {
    const prev = stateRef.current;
    const skin = QUEEN_SKINS.find((s) => s.id === skinId);
    if (!skin) return;
    const unlocked = prev.unlockedQueenSkins ?? ['classic'];
    if (unlocked.includes(skinId)) {
      sound.playTap();
      setState((curr) => ({ ...curr, queenSkin: skinId }));
      onNotify(`${skin.name} seçildi!`);
      return;
    }
    if (prev.gems < skin.costGems) {
      sound.playError();
      onNotify(`Bu görünüş üçün ${skin.costGems} daş lazımdır!`);
      return;
    }
    sound.playUpgradeComplete();
    setState((curr) => ({
      ...curr,
      gems: curr.gems - skin.costGems,
      queenSkin: skinId,
      unlockedQueenSkins: Array.from(new Set([...(curr.unlockedQueenSkins ?? ['classic']), skinId])),
    }));
    onLogActivity('army', 'Yeni Kraliça görünüşü', `${skin.name} açıldı və taxıldı.`);
    onNotify(`${skin.name} açıldı!`);
  };

  const handleUpgradeWarden = () => {
    const prev = stateRef.current;
    const currentLv = prev.wardenLevel || 1;
    if (currentLv >= 8) return;
    const cost = getWardenStats(currentLv).upgradeElixir;
    if (prev.elixir < cost) {
      sound.playError();
      onNotify('Eliksirin çatmır!');
      return;
    }
    sound.playWardenAbility();
    setState((curr) => ({
      ...curr,
      elixir: curr.elixir - cost,
      wardenLevel: (curr.wardenLevel || 1) + 1,
    }));
    onLogActivity('army', 'Böyük Mühafiz gücləndi', `Yeni səviyyə: Sv. ${currentLv + 1}`);
    onNotify(`Böyük Mühafiz Sv. ${currentLv + 1} oldu!`);
  };

  const handleUpgradeChampion = () => {
    const prev = stateRef.current;
    const thLevel = getTownHallLevel(prev.buildings);
    if (thLevel < ROYAL_CHAMPION_UNLOCK_TH) {
      sound.playError();
      onNotify(`Kral Çempionu üçün Town Hall ${ROYAL_CHAMPION_UNLOCK_TH} lazımdır!`);
      return;
    }
    const currentLv = prev.championLevel || 1;
    if (currentLv >= 8) return;
    const cost = getChampionStats(currentLv).upgradeDarkElixir;
    if (prev.darkElixir < cost) {
      sound.playError();
      onNotify('Qara Eliksirin çatmır!');
      return;
    }
    sound.playChampionAbility();
    setState((curr) => ({
      ...curr,
      darkElixir: curr.darkElixir - cost,
      championLevel: (curr.championLevel || 1) + 1,
    }));
    onLogActivity('army', 'Kral Çempionu gücləndi', `Yeni səviyyə: Sv. ${currentLv + 1}`);
    onNotify(`Kral Çempionu Sv. ${currentLv + 1} oldu!`);
  };

  const handleUnlockEquipment = (eqId: HeroEquipmentId) => {
    const prev = stateRef.current;
    const def = HERO_EQUIPMENT_DEFS[eqId];
    const unlocked = prev.unlockedEquipment ?? ['vampstache'];
    if (unlocked.includes(eqId)) return;
    const ore = prev.heroOre ?? 0;
    if (ore < def.unlockOreCost) {
      sound.playError();
      onNotify(`${def.name} üçün ${def.unlockOreCost} Ulduz Filizi lazımdır.`);
      return;
    }
    sound.playUpgradeComplete();
    setState((curr) => {
      const curUnlocked = curr.unlockedEquipment ?? ['vampstache'];
      if (curUnlocked.includes(eqId)) return curr;
      return {
        ...curr,
        heroOre: (curr.heroOre ?? 0) - def.unlockOreCost,
        unlockedEquipment: [...curUnlocked, eqId],
        equipmentLevels: { ...(curr.equipmentLevels ?? {}), [eqId]: curr.equipmentLevels?.[eqId] || 1 },
        equippedEquipment: {
          ...(curr.equippedEquipment ?? {}),
          [def.hero]: curr.equippedEquipment?.[def.hero] ?? eqId,
        },
      };
    });
    onLogActivity('army', 'Yeni Avadanlıq açıldı', `${def.name} artıq istifadəyə hazırdır.`);
    onNotify(`${def.name} açıldı və taxıldı!`);
  };

  const handleEquipEquipment = (hero: HeroId, eqId: HeroEquipmentId | null) => {
    sound.playTap();
    setState((curr) => ({
      ...curr,
      equippedEquipment: {
        ...(curr.equippedEquipment ?? {}),
        [hero]: eqId,
      },
    }));
    if (eqId) {
      onNotify(`${HERO_EQUIPMENT_DEFS[eqId].name} taxıldı!`);
    } else {
      onNotify('Avadanlıq çıxarıldı.');
    }
  };

  const handleUpgradeEquipment = (eqId: HeroEquipmentId) => {
    const prev = stateRef.current;
    const def = HERO_EQUIPMENT_DEFS[eqId];
    const lv = prev.equipmentLevels?.[eqId] || 1;
    if (lv >= MAX_EQUIPMENT_LEVEL) return;
    const cost = 20 + Math.max(0, lv - 1) * 18;
    if ((prev.heroOre ?? 0) < cost) {
      sound.playError();
      onNotify(`Yüksəltmə üçün ${cost} Ulduz Filizi lazımdır.`);
      return;
    }
    sound.playUpgradeComplete();
    setState((curr) => ({
      ...curr,
      heroOre: (curr.heroOre ?? 0) - cost,
      equipmentLevels: {
        ...(curr.equipmentLevels ?? {}),
        [eqId]: Math.min(MAX_EQUIPMENT_LEVEL, (curr.equipmentLevels?.[eqId] || 1) + 1),
      },
    }));
    onLogActivity('army', `${def.name} yüksəldi`, `Sv. ${lv + 1}`);
    onNotify(`${def.name} Sv. ${lv + 1} oldu!`);
  };

  const handleUnlockPet = (petId: HeroPetId) => {
    const prev = stateRef.current;
    const def = HERO_PET_DEFS[petId];
    const unlocked = prev.unlockedPets ?? [];
    if (unlocked.includes(petId)) return;
    if ((prev.heroOre ?? 0) < def.unlockOreCost) {
      sound.playError();
      onNotify(`${def.name} üçün ${def.unlockOreCost} Ulduz Filizi lazımdır.`);
      return;
    }
    sound.playVictory();
    setState((curr) => {
      const curUnlocked = curr.unlockedPets ?? [];
      if (curUnlocked.includes(petId)) return curr;
      return {
        ...curr,
        heroOre: (curr.heroOre ?? 0) - def.unlockOreCost,
        unlockedPets: [...curUnlocked, petId],
        petLevels: { ...(curr.petLevels ?? {}), [petId]: curr.petLevels?.[petId] || 1 },
      };
    });
    onLogActivity('army', 'Yeni Yoldaş Heyvan!', `${def.name} Heyvan Evinə qatıldı.`);
    onNotify(`${def.name} açıldı! İndi onu bir qəhrəmana təyin et.`);
  };

  const handleAssignPet = (hero: HeroId, petId: HeroPetId | null) => {
    sound.playTap();
    setState((curr) => {
      const nextPets: Partial<Record<HeroId, HeroPetId | null>> = {
        ...(curr.equippedPets ?? {}),
      };
      if (petId) {
        (['king', 'queen', 'warden'] as HeroId[]).forEach((h) => {
          if (nextPets[h] === petId) nextPets[h] = null;
        });
      }
      nextPets[hero] = petId;
      return {
        ...curr,
        equippedPets: nextPets,
      };
    });
    if (petId) {
      onNotify(`${HERO_PET_DEFS[petId].name} təyin edildi!`);
    } else {
      onNotify('Heyvan təyinatı ləğv edildi.');
    }
  };

  const handleUpgradePet = (petId: HeroPetId) => {
    const prev = stateRef.current;
    const def = HERO_PET_DEFS[petId];
    const lv = prev.petLevels?.[petId] || 1;
    if (lv >= MAX_EQUIPMENT_LEVEL) return;
    const cost = 20 + Math.max(0, lv - 1) * 18 + 10;
    if ((prev.heroOre ?? 0) < cost) {
      sound.playError();
      onNotify(`Yüksəltmə üçün ${cost} Ulduz Filizi lazımdır.`);
      return;
    }
    sound.playUpgradeComplete();
    setState((curr) => ({
      ...curr,
      heroOre: (curr.heroOre ?? 0) - cost,
      petLevels: {
        ...(curr.petLevels ?? {}),
        [petId]: Math.min(MAX_EQUIPMENT_LEVEL, (curr.petLevels?.[petId] || 1) + 1),
      },
    }));
    onLogActivity('army', `${def.name} gücləndi`, `Sv. ${lv + 1}`);
    onNotify(`${def.name} Sv. ${lv + 1} oldu!`);
  };

  const handleToggleAutoCollect = () => {
    const prev = stateRef.current;
    const nextVal = !prev.autoCollectEnabled;
    sound.playTap();
    setState((curr) => ({ ...curr, autoCollectEnabled: nextVal }));
    onNotify(nextVal ? 'Avto-Yığım aktivləşdirildi!' : 'Avto-Yığım söndürüldü.');
  };

  const handleBatchBoostResources = () => {
    const prev = stateRef.current;
    if ((prev.magicItems.resource_potion || 0) > 0) {
      handleUseMagicItem('resource_potion');
      return;
    }
    const gemCost = 15;
    if (prev.gems < gemCost) {
      sound.playError();
      onNotify('Resurs gücləndirmə üçün 15 daş və ya Resurs İksiri lazımdır!');
      return;
    }
    sound.playCoin();
    const now = Date.now();
    setState((curr) => {
      if (curr.gems < gemCost) return curr;
      const baseEnd =
        curr.magicBoosts.resourceBoostEndsAt && curr.magicBoosts.resourceBoostEndsAt > now
          ? curr.magicBoosts.resourceBoostEndsAt
          : now;
      return {
        ...curr,
        gems: curr.gems - gemCost,
        magicBoosts: {
          ...curr.magicBoosts,
          resourceBoostEndsAt: baseEnd + RESOURCE_POTION_DURATION_SEC * 1000,
        },
      };
    });
    onLogActivity('magic', 'Mədənlər gücləndirildi', '15 daş ilə bütün mədənlər 2× hasilata keçdi.');
    onNotify('Bütün mədənlər 2× sürətlə işləyir! (-15 daş)');
  };

  const handlePaintWallAt = (x: number, y: number) => {
    const prev = stateRef.current;
    const thLevel = getTownHallLevel(prev.buildings);
    const maxWalls = getMaxBuildingsOfType('wall', thLevel);
    const wallCount = prev.buildings.filter((b) => b.type === 'wall').length;
    if (wallCount >= maxWalls) return;
    if (!canPlaceBuildingAt(prev.buildings, prev.obstacles, 'wall', x, y)) return;
    const cost = getBuildingUpgradeCost('wall', 1);
    if (prev.gold < cost) {
      sound.playError();
      onNotify('Divar üçün qızılın çatmır!');
      setWallPaintActive(false);
      return;
    }
    sound.playBuild();
    spawnFloatAt(x, y, 1, 1, 'Divar', '#cbd5e1');
    const newId = 'b_wall_' + Math.random().toString(36).substring(2, 9);
    const nextState: GameState = {
      ...prev,
      gold: prev.gold - cost,
      clanGames: advanceClanGamesProgress(prev.clanGames, { upgrades: 1 }),
      stats: { ...prev.stats, totalUpgrades: prev.stats.totalUpgrades + 1 },
      buildings: [
        ...prev.buildings,
        { id: newId, type: 'wall', level: 1, x, y, storedResource: 0, buildEndsAt: null },
      ],
    };
    stateRef.current = nextState;
    setState(nextState);
  };

  const handleSaveLayoutSlot = (slotIndex: number) => {
    const prev = stateRef.current;
    const positions = snapshotBuildingPositions(prev.buildings);
    const slotName = prev.layouts[slotIndex]?.name ?? `Plan ${slotIndex + 1}`;
    sound.playUpgradeComplete();
    setState((curr) => ({
      ...curr,
      activeLayoutIndex: slotIndex,
      layouts: curr.layouts.map((slot, idx) =>
        idx === slotIndex ? { ...slot, positions, savedAt: Date.now() } : slot
      ),
    }));
    onLogActivity('layout', 'Plan yadda saxlandı', `${slotName} (${prev.buildings.length} bina).`);
    onNotify(`${slotName} yadda saxlandı!`);
  };

  const handleLoadLayoutSlot = (slotIndex: number) => {
    const prev = stateRef.current;
    const slot = prev.layouts[slotIndex];
    if (!slot || Object.keys(slot.positions || {}).length === 0) return;
    sound.playTap();
    setState((curr) => {
      const placed: typeof curr.buildings = [];
      for (const b of curr.buildings) {
        const targetPos = slot.positions[b.id];
        if (
          targetPos &&
          canPlaceBuildingAt(placed, curr.obstacles, b.type, targetPos.x, targetPos.y)
        ) {
          placed.push({ ...b, x: targetPos.x, y: targetPos.y });
        } else if (canPlaceBuildingAt(placed, curr.obstacles, b.type, b.x, b.y)) {
          placed.push(b);
        } else {
          // Fallback scan for first empty valid cell
          let found = false;
          for (let gy = 0; gy < GRID_ROWS && !found; gy += 1) {
            for (let gx = 0; gx < GRID_COLS && !found; gx += 1) {
              if (canPlaceBuildingAt(placed, curr.obstacles, b.type, gx, gy)) {
                placed.push({ ...b, x: gx, y: gy });
                found = true;
              }
            }
          }
          if (!found) placed.push(b);
        }
      }
      return { ...curr, activeLayoutIndex: slotIndex, buildings: placed };
    });
    setLayoutOpen(false);
    onLogActivity('layout', 'Plan tətbiq edildi', `${slot.name} aktivləşdirildi.`);
    onNotify(`${slot.name} tətbiq edildi!`);
  };

  const handleApplyLayoutPreset = (preset: 'fortress' | 'ring') => {
    const prev = stateRef.current;
    const thFirst = [...prev.buildings].sort((a, b) => {
      const priority = (t: BuildingType) => {
        if (t === 'town_hall') return 0;
        if (t === 'clan_castle') return 1;
        if (preset === 'ring') {
          if (t === 'gold_storage' || t === 'elixir_storage' || t === 'dark_elixir_storage') return 2;
          if (
            t === 'cannon' ||
            t === 'archer_tower' ||
            t === 'mortar' ||
            t === 'air_defense' ||
            t === 'wizard_tower' ||
            t === 'air_sweeper' ||
            t === 'inferno_tower' ||
            t === 'x_bow' ||
            t === 'eagle_artillery'
          ) {
            return 3;
          }
          if (t === 'wall') return 4;
          return 5;
        }
        if (
          t === 'cannon' ||
          t === 'archer_tower' ||
          t === 'mortar' ||
          t === 'air_defense' ||
          t === 'wizard_tower' ||
          t === 'air_sweeper' ||
          t === 'inferno_tower' ||
          t === 'x_bow' ||
          t === 'eagle_artillery'
        ) {
          return 2;
        }
        if (t === 'wall') return 3;
        if (t === 'gold_storage' || t === 'elixir_storage' || t === 'dark_elixir_storage') return 4;
        return 5;
      };
      return priority(a.type) - priority(b.type);
    });

    const placed: typeof prev.buildings = [];
    const centerX = 5;
    const centerY = 3;

    for (const b of thFirst) {
      let bestX = b.x;
      let bestY = b.y;
      let bestScore = Infinity;
      const def = BUILDING_DEFS[b.type];
      for (let gy = 0; gy <= GRID_ROWS - def.height; gy += 1) {
        for (let gx = 0; gx <= GRID_COLS - def.width; gx += 1) {
          if (!canPlaceBuildingAt(placed, prev.obstacles, b.type, gx, gy)) continue;
          const dist = Math.hypot(gx + def.width / 2 - (centerX + 1), gy + def.height / 2 - (centerY + 1));
          const wantsOuter =
            b.type === 'gold_mine' ||
            b.type === 'elixir_collector' ||
            b.type === 'house' ||
            b.type === 'army_camp';
          const score = wantsOuter ? Math.abs(dist - 4.4) : dist;
          if (score < bestScore) {
            bestScore = score;
            bestX = gx;
            bestY = gy;
          }
        }
      }
      placed.push({ ...b, x: bestX, y: bestY });
    }

    sound.playUpgradeComplete();
    setState((curr) => ({ ...curr, buildings: placed }));
    setLayoutOpen(false);
    const label = preset === 'fortress' ? 'Mərkəzi Qala' : 'Dairəvi Anbar Qoruması';
    onLogActivity('layout', 'Hazır plan quruldu', `${label} düzülüşü tətbiq edildi.`);
    onNotify(`${label} düzülüşü quruldu!`);
  };

  const handleUpgradeAllWalls = () => {
    const prev = stateRef.current;
    const wallMaxLv = BUILDING_DEFS.wall.maxLevel;
    const targets = prev.buildings.filter((b) => b.type === 'wall' && !b.buildEndsAt && b.level < wallMaxLv);
    if (targets.length === 0) return;
    const totalCost = targets.reduce((sum, w) => sum + getBuildingUpgradeCost('wall', w.level + 1), 0);
    if (prev.gold < totalCost) {
      sound.playError();
      onNotify('Bütün divarlar üçün qızılın çatmır!');
      return;
    }
    sound.playUpgradeComplete();
    setState((curr) => ({
      ...curr,
      gold: curr.gold - totalCost,
      clanGames: advanceClanGamesProgress(curr.clanGames, { upgrades: targets.length }),
      stats: { ...curr.stats, totalUpgrades: curr.stats.totalUpgrades + targets.length },
      buildings: curr.buildings.map((b) =>
        b.type === 'wall' && !b.buildEndsAt && b.level < wallMaxLv ? { ...b, level: b.level + 1 } : b
      ),
    }));
    onLogActivity('build', 'Divarlar gücləndirildi', `${targets.length} divar +1 səviyyəyə qaldırıldı.`);
    onNotify(`${targets.length} divar +1 səviyyəyə qaldırıldı!`);
  };

  const handleCancelQueued = (itemId: string) => {
    sound.playTap();
    setState((prev) => {
      const target = prev.trainingQueue.find((i) => i.id === itemId);
      if (!target) return prev;
      const { maxElixir, maxDarkElixir } = getResourceCapacities(prev.buildings);
      const tDef = TROOP_DEFS[target.type];
      const isDarkTroop = Boolean(tDef.darkElixirCost && tDef.darkElixirCost > 0);
      const now = Date.now();
      const boostActive = Boolean(
        prev.magicBoosts.trainingBoostEndsAt && prev.magicBoosts.trainingBoostEndsAt > now
      );
      const speedMult =
        getTrainingSpeedMultiplier(prev.buildings) * (boostActive ? TRAINING_POTION_MULTIPLIER : 1);

      const filtered = prev.trainingQueue.filter((i) => i.id !== itemId);
      let cursor = now;
      const repacked = filtered.map((item) => {
        const durMs = Math.max(500, (TROOP_DEFS[item.type].trainTime / speedMult) * 1000);
        const remStart = Math.max(cursor, item.startedAt <= now ? now : cursor);
        const remDur = item.startedAt <= now ? Math.max(200, item.endsAt - now) : durMs;
        cursor = remStart + remDur;
        return { ...item, startedAt: remStart, endsAt: cursor };
      });

      return {
        ...prev,
        elixir: isDarkTroop ? prev.elixir : Math.min(maxElixir, prev.elixir + tDef.elixirCost),
        darkElixir: isDarkTroop
          ? Math.min(maxDarkElixir, prev.darkElixir + (tDef.darkElixirCost ?? 0))
          : prev.darkElixir,
        trainingQueue: repacked,
      };
    });
  };

  const handleFinishQueueWithGems = () => {
    if (state.trainingQueue.length === 0) return;
    const endMs = state.trainingQueue[state.trainingQueue.length - 1].endsAt;
    const gemCost = getGemCostForSeconds(Math.max(0, (endMs - Date.now()) / 1000));
    if (state.gems < gemCost) {
      sound.playError();
      onNotify('Daşın çatmır!');
      return;
    }

    sound.playUpgradeComplete();
    setState((prev) => {
      const nextArmy = { ...prev.army };
      for (const item of prev.trainingQueue) {
        nextArmy[item.type] = (nextArmy[item.type] || 0) + 1;
      }
      return {
        ...prev,
        gems: prev.gems - gemCost,
        army: nextArmy,
        dailyQuests: {
          ...prev.dailyQuests,
          troopsTrained: prev.dailyQuests.troopsTrained + prev.trainingQueue.length,
        },
        trainingQueue: [],
      };
    });
    onNotify('Bütün əsgərlər hazırdır!');
  };

  const handleUseMagicItem = (type: MagicItemType, targetBuildingId?: string) => {
    const prev = stateRef.current;
    const owned = prev.magicItems[type] || 0;
    if (owned <= 0) {
      sound.playError();
      onNotify(`${MAGIC_ITEM_DEFS[type].name} çantanda yoxdur.`);
      return;
    }

    const now = Date.now();

    if (type === 'book_of_building') {
      const activeBuilds = prev.buildings.filter((b) => b.buildEndsAt !== null);
      if (activeBuilds.length === 0) {
        sound.playError();
        onNotify('Hazırda aktiv bina tikintisi yoxdur.');
        return;
      }
      const target =
        (targetBuildingId ? activeBuilds.find((b) => b.id === targetBuildingId) : undefined) ??
        [...activeBuilds].sort((a, b) => (b.buildEndsAt ?? 0) - (a.buildEndsAt ?? 0))[0];
      const def = BUILDING_DEFS[target.type];

      sound.playUpgradeComplete();
      spawnFloatAt(target.x, target.y, def.width, def.height, 'Kitabla bitdi!', '#fde047');
      setState((curr) => {
        if ((curr.magicItems.book_of_building || 0) <= 0) return curr;
        return {
          ...curr,
          magicItems: {
            ...curr.magicItems,
            book_of_building: Math.max(0, curr.magicItems.book_of_building - 1),
          },
          buildings: curr.buildings.map((b) =>
            b.id === target.id
              ? { ...b, buildEndsAt: null, level: b.isNewBuild ? b.level : b.level + 1, isNewBuild: false }
              : b
          ),
        };
      });
      onNotify(`İnşaat Kitabı işlədildi! ${def.name} hazırdır!`);
      return;
    }

    if (type === 'training_potion') {
      sound.playElixir();
      setState((curr) => {
        if ((curr.magicItems.training_potion || 0) <= 0) return curr;
        const currNow = Date.now();
        const wasActive = Boolean(
          curr.magicBoosts.trainingBoostEndsAt && curr.magicBoosts.trainingBoostEndsAt > currNow
        );
        const baseEnd = wasActive ? curr.magicBoosts.trainingBoostEndsAt! : currNow;
        const nextEnd = baseEnd + TRAINING_POTION_DURATION_SEC * 1000;

        let nextQueue = curr.trainingQueue;
        if (!wasActive && curr.trainingQueue.length > 0) {
          let cursor = currNow;
          nextQueue = curr.trainingQueue.map((item) => {
            const remMs = Math.max(200, (item.endsAt - Math.max(currNow, item.startedAt)) / TRAINING_POTION_MULTIPLIER);
            const startedAt = cursor;
            cursor = startedAt + remMs;
            return { ...item, startedAt, endsAt: cursor };
          });
        }

        return {
          ...curr,
          magicItems: {
            ...curr.magicItems,
            training_potion: Math.max(0, curr.magicItems.training_potion - 1),
          },
          magicBoosts: {
            ...curr.magicBoosts,
            trainingBoostEndsAt: nextEnd,
          },
          trainingQueue: nextQueue,
        };
      });
      onNotify('Məşq İksiri aktivləşdirildi! Ordu 4× sürətlə hazırlanır.');
      return;
    }

    if (type === 'resource_potion') {
      sound.playCoin();
      setState((curr) => {
        if ((curr.magicItems.resource_potion || 0) <= 0) return curr;
        const baseEnd =
          curr.magicBoosts.resourceBoostEndsAt && curr.magicBoosts.resourceBoostEndsAt > now
            ? curr.magicBoosts.resourceBoostEndsAt
            : now;
        return {
          ...curr,
          magicItems: {
            ...curr.magicItems,
            resource_potion: Math.max(0, curr.magicItems.resource_potion - 1),
          },
          magicBoosts: {
            ...curr.magicBoosts,
            resourceBoostEndsAt: baseEnd + RESOURCE_POTION_DURATION_SEC * 1000,
          },
        };
      });
      onNotify('Resurs İksiri aktivləşdirildi! Mədənlər 2× hasilat verir.');
    }
  };

  const handleClaimDaily = (questId: string) => {
    const q = DAILY_QUEST_DEFS.find((item) => item.id === questId);
    if (!q || state.dailyQuests.claimedIds.includes(questId) || q.getValue(state) < q.target) return;
    sound.playGem();
    let healerUnlockedNow = false;
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      const nextMagic = q.rewardMagicItem
        ? {
            ...prev.magicItems,
            [q.rewardMagicItem]: Math.min(
              MAX_MAGIC_ITEM_STACK,
              (prev.magicItems[q.rewardMagicItem] || 0) + 1
            ),
          }
        : prev.magicItems;
      const curEq = prev.unlockedEquipment ?? ['vampstache'];
      healerUnlockedNow = !curEq.includes('healer_puppet');
      return {
        ...prev,
        gold: Math.min(maxGold, prev.gold + q.rewardGold),
        elixir: Math.min(maxElixir, prev.elixir + q.rewardElixir),
        gems: prev.gems + q.rewardGems,
        heroOre: (prev.heroOre ?? 0) + 20,
        unlockedEquipment: healerUnlockedNow ? [...curEq, 'healer_puppet'] : curEq,
        magicItems: nextMagic,
        seasonPass: addSeasonPassPoints(prev.seasonPass, 35, 'quests'),
        dailyQuests: {
          ...prev.dailyQuests,
          claimedIds: [...prev.dailyQuests.claimedIds, questId],
        },
      };
    });
    const itemNote = q.rewardMagicItem ? ` · +1 ${MAGIC_ITEM_DEFS[q.rewardMagicItem].name}` : '';
    const gearNote = healerUnlockedNow ? ' · Şəfa Kuklası açıldı!' : '';
    onNotify(`Mükafat alındı! +${q.rewardGems} daş · +20 Filiz · +35 xal${itemNote}${gearNote}`);
  };

  const handleClaimAchievement = (achId: string) => {
    const a = ACHIEVEMENT_DEFS.find((item) => item.id === achId);
    if (!a || state.stats.claimedAchievements.includes(achId) || a.getValue(state) < a.target) return;
    sound.playGem();
    let healerUnlockedNow = false;
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      const nextMagic = a.rewardMagicItem
        ? {
            ...prev.magicItems,
            [a.rewardMagicItem]: Math.min(
              MAX_MAGIC_ITEM_STACK,
              (prev.magicItems[a.rewardMagicItem] || 0) + 1
            ),
          }
        : prev.magicItems;
      const curEq = prev.unlockedEquipment ?? ['vampstache'];
      healerUnlockedNow = !curEq.includes('healer_puppet');
      return {
        ...prev,
        gold: Math.min(maxGold, prev.gold + a.rewardGold),
        elixir: Math.min(maxElixir, prev.elixir + a.rewardElixir),
        gems: prev.gems + a.rewardGems,
        heroOre: (prev.heroOre ?? 0) + 35,
        unlockedEquipment: healerUnlockedNow ? [...curEq, 'healer_puppet'] : curEq,
        magicItems: nextMagic,
        seasonPass: addSeasonPassPoints(prev.seasonPass, 60, 'quests'),
        stats: {
          ...prev.stats,
          claimedAchievements: [...prev.stats.claimedAchievements, achId],
        },
      };
    });
    const itemNote = a.rewardMagicItem ? ` · +1 ${MAGIC_ITEM_DEFS[a.rewardMagicItem].name}` : '';
    const gearNote = healerUnlockedNow ? ' · Şəfa Kuklası açıldı!' : '';
    onNotify(`Nailiyyət mükafatı: +${a.rewardGems} daş · +35 Filiz · +60 xal${itemNote}${gearNote}!`);
  };

  const handleClaimStarBonus = () => {
    if (state.starBonusStars < 5) return;
    const bonusItem: MagicItemType = MAGIC_ITEM_ORDER[state.starBonusChestsClaimed % MAGIC_ITEM_ORDER.length];
    const lassiUnlockedNow = !(state.unlockedPets ?? []).includes('lassi');
    sound.playVictory();
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      const curPets = prev.unlockedPets ?? [];
      const unlockLassi = !curPets.includes('lassi');
      return {
        ...prev,
        gold: Math.min(maxGold, prev.gold + 2500),
        elixir: Math.min(maxElixir, prev.elixir + 2200),
        gems: prev.gems + 25,
        heroOre: (prev.heroOre ?? 0) + 45,
        unlockedPets: unlockLassi ? [...curPets, 'lassi'] : curPets,
        magicItems: {
          ...prev.magicItems,
          [bonusItem]: Math.min(MAX_MAGIC_ITEM_STACK, (prev.magicItems[bonusItem] || 0) + 1),
        },
        starBonusStars: 0,
        starBonusChestsClaimed: prev.starBonusChestsClaimed + 1,
        seasonPass: addSeasonPassPoints(prev.seasonPass, 50, 'quests'),
      };
    });
    onPushNotification(
      'Ulduz Sandığı açıldı!',
      `+25 daş, +45 Filiz, +1 ${MAGIC_ITEM_DEFS[bonusItem].name}${lassiUnlockedNow ? ' və yeni heyvan: L.A.S.S.I!' : '!'}`,
      'quests'
    );
  };

  const handleClaimCampaignChest = (stageId: string) => {
    const prev = stateRef.current;
    const stage = GOBLIN_CAMPAIGN_STAGES.find((s) => s.id === stageId);
    if (!stage) return;
    if ((prev.campaignProgress[stageId] || 0) < 3) return;
    if (prev.campaignClaimedChests.includes(stageId)) return;
    sound.playGem();
    setState((curr) => ({
      ...curr,
      gems: curr.gems + stage.chestGems3Star,
      campaignClaimedChests: [...curr.campaignClaimedChests, stageId],
    }));
    onLogActivity('campaign', 'Qoblin sandığı açıldı', `${stage.name}: +${stage.chestGems3Star} daş.`);
    onNotify(`3 ulduz sandığı açıldı! +${stage.chestGems3Star} daş!`);
  };

  const handleCompleteRaid = (
    summary: RaidSummary,
    remainingArmy: ArmyCounts,
    remainingSpells: SpellCounts,
    replay?: BattleReplay
  ) => {
    const prev = stateRef.current;
    const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(prev.buildings);
    const nextStarProgress = summary.isDefense
      ? prev.starBonusStars
      : Math.min(5, prev.starBonusStars + summary.stars);
    const starChestReady = !summary.isDefense && prev.starBonusStars < 5 && nextStarProgress >= 5;

    // Update Goblin campaign progress if this was a campaign attack
    let nextCampaignProgress = prev.campaignProgress;
    let campaignDarkBonus = 0;
    let campaignGemBonus = 0;
    if (summary.isCampaign && summary.campaignStageId) {
      const st = GOBLIN_CAMPAIGN_STAGES.find((s) => s.id === summary.campaignStageId);
      const prevStars = prev.campaignProgress[summary.campaignStageId] || 0;
      const bestStars = Math.max(prevStars, summary.stars);
      nextCampaignProgress = { ...prev.campaignProgress, [summary.campaignStageId]: bestStars };
      if (st && summary.victory) {
        campaignDarkBonus = Math.round(st.rewardDarkElixir * (summary.stars / 3));
        if (prevStars === 0) {
          campaignGemBonus = st.rewardGemsFirstWin;
        }
      }
    }

    // Update Clan War League & Tournament Bracket progress if this was a war attack
    let nextWar = prev.warLeague;
    let warEndedInfo: {
      playerStars: number;
      rivalStars: number;
      medals: number;
      roundLabel?: string;
      isChampion?: boolean;
      canAdvance?: boolean;
    } | null = null;
    if (summary.isWarAttack && summary.warSlotId && prev.warLeague.status === 'active') {
      const updatedSlots = prev.warLeague.enemySlots.map((slot) =>
        slot.id === summary.warSlotId
          ? {
              ...slot,
              attacked: true,
              starsEarned: Math.max(slot.starsEarned, summary.stars),
              destructionPct: Math.max(slot.destructionPct, summary.destructionPct),
            }
          : slot
      );
      const playerStars = updatedSlots.reduce((sum, s) => sum + s.starsEarned, 0);
      const playerTotalDestruction = updatedSlots.reduce((sum, s) => sum + s.destructionPct, 0);
      const attacksLeft = Math.max(0, prev.warLeague.attacksLeft - 1);
      // Simulate rival clan counter-attack stars smoothly (0..3 per round, balanced)
      const rivalGain = Math.floor(Math.random() * 2) + (Math.random() > 0.35 ? 1 : 0);
      const rivalStars = Math.min(9, prev.warLeague.rivalStars + rivalGain);

      if (attacksLeft === 0) {
        const league = getLeagueForTrophies(prev.trophies);
        const activeTournament = prev.warLeague.tournament;

        if (activeTournament) {
          const round = activeTournament.currentRound;
          const bracketRes = advanceBracketOnRoundComplete(
            activeTournament,
            round,
            playerStars,
            rivalStars,
            playerTotalDestruction
          );
          const rewards = computeTournamentRewards(
            league,
            round,
            playerStars,
            bracketRes.playerWonRound,
            bracketRes.isChampion
          );
          const roundLabel = bracketRes.isChampion
            ? 'Çempion (Final)'
            : WAR_ROUND_NAMES[round];

          const historyEntry = {
            id: `wh-${Date.now()}`,
            rivalName: prev.warLeague.rivalClan?.name ?? 'Rəqib Klan',
            rivalTag: prev.warLeague.rivalClan?.tag ?? '#RIV',
            leagueName: league.name,
            playerStars,
            rivalStars,
            outcome: bracketRes.outcome,
            medalsEarned: rewards.medals,
            bonusGold: rewards.bonusGold,
            bonusElixir: rewards.bonusElixir,
            darkElixirEarned: rewards.darkElixir,
            gemsEarned: rewards.gems,
            tournamentRoundLabel: roundLabel,
            isTournamentChampion: bracketRes.isChampion,
            completedAt: Date.now(),
          };
          nextWar = {
            ...prev.warLeague,
            status: 'completed',
            enemySlots: updatedSlots,
            attacksLeft: 0,
            playerStars,
            rivalStars,
            rewardsClaimed: false,
            pendingMedals: rewards.medals,
            pendingBonusGold: rewards.bonusGold,
            pendingBonusElixir: rewards.bonusElixir,
            pendingDarkElixir: rewards.darkElixir,
            pendingGems: rewards.gems,
            pendingMagicItem: rewards.magicItem,
            lastOutcome: bracketRes.outcome,
            tournament: bracketRes.updatedTournament,
            history: [historyEntry, ...prev.warLeague.history].slice(0, 12),
          };
          warEndedInfo = {
            playerStars,
            rivalStars,
            medals: rewards.medals,
            roundLabel,
            isChampion: bracketRes.isChampion,
            canAdvance: bracketRes.playerWonRound && round < 3,
          };
        } else {
          const rewards = computeWarRewards(league, playerStars, rivalStars);
          const historyEntry = {
            id: `wh-${Date.now()}`,
            rivalName: prev.warLeague.rivalClan?.name ?? 'Rəqib Klan',
            rivalTag: prev.warLeague.rivalClan?.tag ?? '#RIV',
            leagueName: league.name,
            playerStars,
            rivalStars,
            outcome: rewards.outcome,
            medalsEarned: rewards.medals,
            bonusGold: rewards.bonusGold,
            bonusElixir: rewards.bonusElixir,
            completedAt: Date.now(),
          };
          nextWar = {
            ...prev.warLeague,
            status: 'completed',
            enemySlots: updatedSlots,
            attacksLeft: 0,
            playerStars,
            rivalStars,
            rewardsClaimed: false,
            pendingMedals: rewards.medals,
            pendingBonusGold: rewards.bonusGold,
            pendingBonusElixir: rewards.bonusElixir,
            pendingDarkElixir: 0,
            pendingGems: 0,
            pendingMagicItem: rewards.magicItem,
            lastOutcome: rewards.outcome,
            history: [historyEntry, ...prev.warLeague.history].slice(0, 12),
          };
          warEndedInfo = { playerStars, rivalStars, medals: rewards.medals };
        }
      } else {
        nextWar = {
          ...prev.warLeague,
          enemySlots: updatedSlots,
          attacksLeft,
          playerStars,
          rivalStars,
        };
      }
    }

    const nextReplays = replay ? [replay, ...(prev.battleReplays || [])].slice(0, 10) : prev.battleReplays;
    const isCap = Boolean(summary.isCapitalRaid && summary.capitalDistrictId);
    const oreEarned = isCap
      ? 10 + summary.stars * 4
      : summary.isDefense
      ? summary.victory
        ? 12
        : 4
      : summary.stars * 5 + (summary.victory ? 15 : 5);
    const nextWins = prev.wins + (!summary.isDefense && !isCap && summary.victory ? 1 : 0);
    const nextTotalStars = prev.stats.totalStarsEarned + (summary.isDefense ? 0 : summary.stars);

    let nextClanCapital = prev.clanCapital ?? createInitialClanCapitalState();
    let capitalClearedBonus = false;
    if (isCap && summary.capitalDistrictId) {
      const dId = summary.capitalDistrictId;
      const curDist = nextClanCapital.districts[dId];
      const bestDestruction = Math.max(curDist.destructionPct, summary.destructionPct);
      const justCompleted = !curDist.completed && bestDestruction >= 100;
      capitalClearedBonus = justCompleted;
      const bonusAttack = justCompleted ? 1 : 0;
      const capGoldGain = summary.capitalGoldEarned ?? 0;
      const medalGain = (summary.raidMedalsEarned ?? 0) + (justCompleted ? 15 : 0);
      nextClanCapital = {
        ...nextClanCapital,
        capitalGold: nextClanCapital.capitalGold + capGoldGain,
        raidMedals: nextClanCapital.raidMedals + medalGain,
        attacksLeft: Math.max(0, nextClanCapital.attacksLeft - 1 + bonusAttack),
        capitalGoldEarnedThisWeekend: nextClanCapital.capitalGoldEarnedThisWeekend + capGoldGain,
        medalsEarnedThisWeekend: nextClanCapital.medalsEarnedThisWeekend + medalGain,
        districts: {
          ...nextClanCapital.districts,
          [dId]: {
            ...curDist,
            destructionPct: bestDestruction,
            starsEarned: Math.max(curDist.starsEarned, summary.stars),
            completed: bestDestruction >= 100,
            buildingHpMap: summary.capitalBuildingHpMap ?? curDist.buildingHpMap,
          },
        },
        districtReplays: replay
          ? { ...nextClanCapital.districtReplays, [dId]: replay }
          : nextClanCapital.districtReplays,
      };
    }

    let nextUnlockedEq = prev.unlockedEquipment ?? ['vampstache'];
    const unlockedGearNames: string[] = [];
    if (!summary.isDefense && nextWins >= 3 && !nextUnlockedEq.includes('spiky_ball')) {
      nextUnlockedEq = [...nextUnlockedEq, 'spiky_ball'];
      unlockedGearNames.push(HERO_EQUIPMENT_DEFS.spiky_ball.name);
    }
    if (!summary.isDefense && nextWins >= 5 && !nextUnlockedEq.includes('eternal_orb')) {
      nextUnlockedEq = [...nextUnlockedEq, 'eternal_orb'];
      unlockedGearNames.push(HERO_EQUIPMENT_DEFS.eternal_orb.name);
    }

    let nextUnlockedPets = prev.unlockedPets ?? [];
    if (!summary.isDefense && nextTotalStars >= 12 && !nextUnlockedPets.includes('electro_owl')) {
      nextUnlockedPets = [...nextUnlockedPets, 'electro_owl'];
      unlockedGearNames.push(HERO_PET_DEFS.electro_owl.name);
    }

    const nextSieges =
      !summary.isDefense && !isCap && summary.siegeUsed
        ? {
            ...(prev.siegeMachines ?? createInitialSieges()),
            [summary.siegeUsed]: Math.max(0, (prev.siegeMachines?.[summary.siegeUsed] || 0) - 1),
          }
        : prev.siegeMachines;

    const nextState: GameState = {
      ...prev,
      gold: Math.min(maxGold, prev.gold + summary.goldEarned),
      elixir: Math.min(maxElixir, prev.elixir + summary.elixirEarned),
      darkElixir: Math.min(maxDarkElixir, prev.darkElixir + campaignDarkBonus),
      gems: prev.gems + (summary.isDefense && summary.victory ? 10 : 0) + campaignGemBonus,
      heroOre: (prev.heroOre ?? 0) + oreEarned,
      unlockedEquipment: nextUnlockedEq,
      unlockedPets: nextUnlockedPets,
      trophies: Math.max(0, prev.trophies + summary.trophiesDelta),
      army: summary.isDefense || isCap ? prev.army : remainingArmy,
      spells: summary.isDefense || isCap ? prev.spells : remainingSpells,
      siegeMachines: nextSieges,
      clanCastleReinforcements:
        !summary.isDefense && !isCap && summary.ccDeployed
          ? {
              troops: {},
              count: 0,
              maxCount: getClanCastleCapacity(prev.buildings),
            }
          : prev.clanCastleReinforcements,
      starBonusStars: nextStarProgress,
      campaignProgress: nextCampaignProgress,
      clanCapital: nextClanCapital,
      battleReplays: nextReplays,
      warLeague: nextWar,
      seasonPass: addSeasonPassPoints(
        prev.seasonPass,
        isCap
          ? 25 + summary.stars * 10
          : summary.isDefense
          ? summary.victory
            ? 10
            : 0
          : summary.stars * 15 + (summary.victory ? 20 : 0),
        isCap ? 'clan_capital' : 'raids'
      ),
      wins: nextWins,
      totalRaids: prev.totalRaids + (summary.isDefense ? 0 : 1),
      bestDestructionPct: Math.max(
        prev.bestDestructionPct ?? 0,
        summary.isDefense ? 0 : summary.destructionPct
      ),
      dailyQuests: {
        ...prev.dailyQuests,
        raidsWon: prev.dailyQuests.raidsWon + (!summary.isDefense && !isCap && summary.victory ? 1 : 0),
        spellsCast: prev.dailyQuests.spellsCast + summary.spellsUsed,
      },
      clanGames: summary.isDefense
        ? prev.clanGames
        : advanceClanGamesProgress(prev.clanGames, {
            stars: summary.stars,
            raids_won: summary.victory ? 1 : 0,
            spells_cast: summary.spellsUsed,
            gold_loot: summary.goldEarned,
            elixir_loot: summary.elixirEarned,
          }),
      stats: {
        ...prev.stats,
        totalStarsEarned: nextTotalStars,
        spellsCast: prev.stats.spellsCast + summary.spellsUsed,
        defensesWon: prev.stats.defensesWon + (summary.isDefense && summary.victory ? 1 : 0),
        totalDefenses: prev.stats.totalDefenses + (summary.isDefense ? 1 : 0),
      },
    };
    stateRef.current = nextState;
    setState(nextState);

    if (isCap) {
      onLogActivity(
        'capital',
        `${summary.enemyName} hücumu`,
        `${summary.destructionPct}% dağıntı · +${summary.capitalGoldEarned ?? 0} P.Qızıl, +${summary.raidMedalsEarned ?? 0} Medal`
      );
      if (capitalClearedBonus) {
        onPushNotification(
          'Paytaxt Rayonu Təmizləndi!',
          `${summary.enemyName} 100% dağıdıldı! +15 bonus Medal və +1 əlavə hücum qazandın.`,
          'village'
        );
      }
      setActiveCapitalDistrict(null);
      setMode('village');
      setCapitalOpen(true);
      return;
    }

    if (unlockedGearNames.length > 0) {
      onPushNotification(
        'Yeni Qəhrəman Gücü Açıldı!',
        `${unlockedGearNames.join(', ')} artıq Ordu → Avadanlıq bölməsində hazırdır.`,
        'army'
      );
    }

    if (starChestReady) {
      onPushNotification('Ulduz Sandığı hazırdır!', 'Tapşırıqlar bölməsindən böyük mükafatı aç.', 'quests');
    }
    if (warEndedInfo) {
      if (warEndedInfo.isChampion) {
        onPushNotification(
          'Turnir Çempionu Oldun! 🏆',
          `Finalı ${warEndedInfo.playerStars} — ${warEndedInfo.rivalStars} qazandın! Əfsanəvi Çempion Sandığı hazırdır.`,
          'village'
        );
      } else if (warEndedInfo.canAdvance) {
        onPushNotification(
          `${warEndedInfo.roundLabel} Qələbəsi!`,
          `${warEndedInfo.playerStars} — ${warEndedInfo.rivalStars} · Növbəti mərhələyə yüksəldin!`,
          'village'
        );
      } else {
        onPushNotification(
          warEndedInfo.roundLabel ? `${warEndedInfo.roundLabel} bitdi` : 'Klan müharibəsi bitdi!',
          `Nəticə: ${warEndedInfo.playerStars} — ${warEndedInfo.rivalStars} · +${warEndedInfo.medals} medal hazırdır.`,
          'village'
        );
      }
    }

    onLogActivity(
      summary.isCampaign ? 'campaign' : summary.isWarAttack ? 'war' : 'raid',
      summary.isDefense ? 'Müdafiə Sınağı bitdi' : `${summary.enemyName} (${summary.stars}★)`,
      `${summary.destructionPct}% dağıntı · +${formatNumber(summary.goldEarned)} qızıl · +${oreEarned} Filiz`
    );

    const wasWar = Boolean(summary.isWarAttack);
    const wasCampaign = Boolean(summary.isCampaign);
    setActiveWarTarget(null);
    setActiveCampaignStage(null);
    setMode('village');
    if (wasWar) {
      setWarOpen(true);
    } else if (wasCampaign) {
      setCampaignOpen(true);
    }
    if (summary.isDefense) {
      onNotify(summary.victory ? 'Müdafiə uğurlu! +10 bonus daş!' : 'Müdafiəni gücləndirməyə çalış.');
    } else if (summary.victory) {
      const darkNote = campaignDarkBonus > 0 ? `, +${campaignDarkBonus} qara` : '';
      const gemNote = campaignGemBonus > 0 ? `, +${campaignGemBonus} daş` : '';
      onNotify(`Qələbə! +${formatNumber(summary.goldEarned)} qızıl · +${oreEarned} Filiz${darkNote}${gemNote}`);
    } else {
      onNotify(`Hücum bitdi · ${summary.destructionPct}% dağıntı · +${oreEarned} Filiz`);
    }
  };

  const handleStartMatchmaking = () => {
    sound.playTap();
    setState((prev) => ({
      ...prev,
      warLeague: {
        ...prev.warLeague,
        status: 'matching',
      },
    }));
  };

  const handleFinishMatchmaking = () => {
    const prev = stateRef.current;
    if (prev.warLeague.status !== 'matching') return;
    const thLevel = getTownHallLevel(prev.buildings);
    const initialLeague = getLeagueForTrophies(prev.trophies);
    const tournament = createTournamentBracket(initialLeague.id, prev.warLeague.seasonNumber);
    const round1Match = getPlayerMatchForRound(tournament, 1);
    const round1Opponent = getOpponentForMatch(round1Match);
    const { rivalClan, enemySlots, league } = generateWarMatch(
      thLevel,
      prev.trophies,
      prev.warLeague.rivalClan?.id,
      1,
      round1Opponent?.id
    );
    const nextState: GameState = {
      ...prev,
      warLeague: {
        ...prev.warLeague,
        status: 'prep',
        prepEndsAt: Date.now() + WAR_PREP_DURATION_SEC * 1000,
        leagueId: league.id,
        rivalClan,
        enemySlots,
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
        tournament,
      },
    };
    stateRef.current = nextState;
    setState(nextState);
    sound.playOpenApp();
    onPushNotification(
      '1/4 Final — Hazırlıq Günü!',
      `8-klanlı turnir başladı! İlk rəqibin: ${rivalClan.name} (${league.name}).`,
      'village'
    );
    onLogActivity('war', 'Turnir Başladı (1/4 Final)', `${rivalClan.name} ilə ilk mərhələ qarşılaşması.`);
  };

  const handleStartWarBattle = () => {
    const prev = stateRef.current;
    if (prev.warLeague.status !== 'prep') return;
    const rivalName = prev.warLeague.rivalClan?.name ?? 'Rəqib klan';
    const roundLabel = prev.warLeague.tournament
      ? WAR_ROUND_NAMES[prev.warLeague.tournament.currentRound]
      : 'Döyüş Günü';
    const nextState: GameState = {
      ...prev,
      warLeague: {
        ...prev.warLeague,
        status: 'active',
        prepEndsAt: null,
      },
    };
    stateRef.current = nextState;
    setState(nextState);
    sound.playOpenApp();
    onPushNotification(`${roundLabel} — Döyüş Günü!`, `${rivalName} bazalarına 3 hücum hazırdır.`, 'village');
    onLogActivity('war', `${roundLabel} Döyüşü başladı`, `${rivalName} qarşısında hücumlar açıldı.`);
  };

  const handleAttackWarSlot = (slot: WarTargetSlot) => {
    sound.playTap();
    setWarOpen(false);
    setSelectedBuildingId(null);
    setSelectedObstacleId(null);
    setPlacingType(null);
    setMovingBuildingId(null);
    setActiveWarTarget(slot);
    setMode('raid');
  };

  const handleClaimWarRewards = () => {
    const prev = stateRef.current;
    const war = prev.warLeague;
    if (war.status !== 'completed' || war.rewardsClaimed) return;
    const ccLevel = getClanCastleLevel(prev.buildings);
    const treasuryCap = getClanCastleTreasuryCap(prev.buildings);
    const currentCcGold = Math.floor(prev.clanCastleLoot.gold || 0);
    const currentCcElixir = Math.floor(prev.clanCastleLoot.elixir || 0);
    const storedGoldAdd =
      ccLevel > 0 ? Math.min(Math.max(0, treasuryCap - currentCcGold), war.pendingBonusGold) : 0;
    const storedElixirAdd =
      ccLevel > 0 ? Math.min(Math.max(0, treasuryCap - currentCcElixir), war.pendingBonusElixir) : 0;
    const overflowGold = war.pendingBonusGold - storedGoldAdd;
    const overflowElixir = war.pendingBonusElixir - storedElixirAdd;
    const darkAdd = war.pendingDarkElixir ?? 0;
    const gemsAdd = war.pendingGems ?? 0;
    const wonTournament = Boolean(war.tournament?.championWon);
    const tourneyFinished = !war.tournament || war.tournament.eliminated || wonTournament;

    sound.playVictory();
    setState((curr) => {
      const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(curr.buildings);
      const rewardItem = curr.warLeague.pendingMagicItem;
      const nextMagic = rewardItem
        ? {
            ...curr.magicItems,
            [rewardItem]: Math.min(MAX_MAGIC_ITEM_STACK, (curr.magicItems[rewardItem] || 0) + 1),
          }
        : curr.magicItems;
      const tCap = getClanCastleTreasuryCap(curr.buildings);
      const hasCc = getClanCastleLevel(curr.buildings) > 0;
      const gCur = Math.floor(curr.clanCastleLoot.gold || 0);
      const eCur = Math.floor(curr.clanCastleLoot.elixir || 0);
      const gToCc = hasCc ? Math.min(Math.max(0, tCap - gCur), curr.warLeague.pendingBonusGold) : 0;
      const eToCc = hasCc ? Math.min(Math.max(0, tCap - eCur), curr.warLeague.pendingBonusElixir) : 0;
      const dGain = curr.warLeague.pendingDarkElixir ?? 0;
      const gemGain = curr.warLeague.pendingGems ?? 0;
      const championDone = Boolean(curr.warLeague.tournament?.championWon);
      const isSeasonDone = !curr.warLeague.tournament || curr.warLeague.tournament.eliminated || championDone;
      return {
        ...curr,
        gold: Math.min(maxGold, curr.gold + (curr.warLeague.pendingBonusGold - gToCc)),
        elixir: Math.min(maxElixir, curr.elixir + (curr.warLeague.pendingBonusElixir - eToCc)),
        darkElixir: Math.min(maxDarkElixir, curr.darkElixir + dGain),
        gems: curr.gems + gemGain,
        clanCastleLoot: {
          gold: gCur + gToCc,
          elixir: eCur + eToCc,
        },
        warMedals: curr.warMedals + curr.warLeague.pendingMedals,
        magicItems: nextMagic,
        warLeague: {
          ...curr.warLeague,
          rewardsClaimed: true,
          pendingDarkElixir: 0,
          pendingGems: 0,
          pendingMagicItem: null,
          legendaryTrophies:
            (curr.warLeague.legendaryTrophies ?? 0) + (championDone ? 1 : 0),
          seasonNumber: curr.warLeague.seasonNumber + (isSeasonDone ? 1 : 0),
        },
      };
    });
    const extras: string[] = [];
    if (darkAdd > 0) extras.push(`+${darkAdd} qara eliksir`);
    if (gemsAdd > 0) extras.push(`+${gemsAdd} daş`);
    if (war.pendingMagicItem) extras.push(`+1 ${MAGIC_ITEM_DEFS[war.pendingMagicItem].name}`);
    const extraNote = extras.length > 0 ? `, ${extras.join(', ')}` : '';
    const placedInCc = storedGoldAdd > 0 || storedElixirAdd > 0;
    const lootNote = placedInCc
      ? overflowGold > 0 || overflowElixir > 0
        ? 'qənimət Klan Qəsrinə və anbara köçürüldü'
        : 'qənimət Klan Qəsri xəzinəsinə əlavə olundu'
      : 'qənimət alındı';
    if (wonTournament) {
      onNotify(`Çempion Mükafatı! +${war.pendingMedals} medal${extraNote} və +1 Əfsanəvi Kubok!`);
    } else if (!tourneyFinished) {
      onNotify(`Mərhələ mükafatı alındı: +${war.pendingMedals} medal, ${lootNote}${extraNote}!`);
    } else {
      onNotify(`+${war.pendingMedals} müharibə medalı, ${lootNote}${extraNote}!`);
    }
  };

  const handleAdvanceTournamentRound = () => {
    const prev = stateRef.current;
    const war = prev.warLeague;
    const tourney = war.tournament;
    if (
      war.status !== 'completed' ||
      !tourney ||
      tourney.eliminated ||
      tourney.championWon ||
      tourney.currentRound >= 3
    ) {
      return;
    }

    const nextRound = (tourney.currentRound + 1) as WarTournamentRound;
    const nextTourney = { ...tourney, currentRound: nextRound };
    const nextMatch = getPlayerMatchForRound(nextTourney, nextRound);
    const nextOpponent = getOpponentForMatch(nextMatch);
    const thLevel = getTownHallLevel(prev.buildings);
    const { rivalClan, enemySlots, league } = generateWarMatch(
      thLevel,
      prev.trophies,
      war.rivalClan?.id,
      nextRound,
      nextOpponent?.id
    );

    const nextState: GameState = (() => {
      // Auto-claim pending round rewards if the user clicks "Mükafatı Al və Növbəti Mərhələyə Keç"
      let gold = prev.gold;
      let elixir = prev.elixir;
      let darkElixir = prev.darkElixir;
      let gems = prev.gems;
      let ccLoot = prev.clanCastleLoot;
      let warMedals = prev.warMedals;
      let magicItems = prev.magicItems;

      if (!war.rewardsClaimed) {
        const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(prev.buildings);
        const tCap = getClanCastleTreasuryCap(prev.buildings);
        const hasCc = getClanCastleLevel(prev.buildings) > 0;
        const gCur = Math.floor(prev.clanCastleLoot.gold || 0);
        const eCur = Math.floor(prev.clanCastleLoot.elixir || 0);
        const gToCc = hasCc ? Math.min(Math.max(0, tCap - gCur), war.pendingBonusGold) : 0;
        const eToCc = hasCc ? Math.min(Math.max(0, tCap - eCur), war.pendingBonusElixir) : 0;
        gold = Math.min(maxGold, prev.gold + (war.pendingBonusGold - gToCc));
        elixir = Math.min(maxElixir, prev.elixir + (war.pendingBonusElixir - eToCc));
        darkElixir = Math.min(maxDarkElixir, prev.darkElixir + (war.pendingDarkElixir ?? 0));
        gems = prev.gems + (war.pendingGems ?? 0);
        ccLoot = { gold: gCur + gToCc, elixir: eCur + eToCc };
        warMedals = prev.warMedals + war.pendingMedals;
        if (war.pendingMagicItem) {
          magicItems = {
            ...prev.magicItems,
            [war.pendingMagicItem]: Math.min(
              MAX_MAGIC_ITEM_STACK,
              (prev.magicItems[war.pendingMagicItem] || 0) + 1
            ),
          };
        }
      }

      return {
        ...prev,
        gold,
        elixir,
        darkElixir,
        gems,
        clanCastleLoot: ccLoot,
        warMedals,
        magicItems,
        warLeague: {
          ...prev.warLeague,
          status: 'prep',
          prepEndsAt: Date.now() + WAR_PREP_DURATION_SEC * 1000,
          leagueId: league.id,
          rivalClan,
          enemySlots,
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
          tournament: nextTourney,
        },
      };
    })();

    stateRef.current = nextState;
    setState(nextState);
    sound.playVictory();
    const roundTitle = WAR_ROUND_NAMES[nextRound];
    onPushNotification(
      `${roundTitle} Başladı!`,
      `Yeni rəqib: ${rivalClan.name} (${league.name}). Bazaları kəşf et və döyüşə hazırlaş.`,
      'village'
    );
    onLogActivity('war', `${roundTitle} mərhələsi açıldı`, `Rəqib: ${rivalClan.name}`);
    onNotify(`${roundTitle} mərhələsinə keçildi! Rəqib: ${rivalClan.name}`);
  };

  const handleRequestReinforcements = () => {
    const prev = stateRef.current;
    const cc = prev.buildings.find((b) => b.type === 'clan_castle');
    if (!cc) {
      sound.playError();
      onNotify('Əvvəlcə Klan Qəsri tikməlisən!');
      return;
    }
    const capacity = getClanCastleCapacity(prev.buildings);
    const donation = generateAllianceDonation(capacity, cc.level);
    const housingUsed = getClanCastleHousingUsed(donation);
    const unitCount = TROOP_ORDER.reduce((sum, t) => sum + (donation[t] || 0), 0);

    sound.playTrain();
    spawnFloatAt(cc.x, cc.y, 2, 2, 'Dəstək gəldi!', '#7dd3fc');
    setState((curr) => ({
      ...curr,
      clanCastleReinforcements: {
        troops: donation,
        count: housingUsed,
        maxCount: capacity,
      },
    }));
    onPushNotification(
      'Klan dəstəyi çatdı!',
      `${unitCount} ittifaq əsgəri (${housingUsed}/${capacity} yer) Klan Qəsrində hazırdır.`,
      'village'
    );
  };

  const handleDismissReinforcements = () => {
    const prev = stateRef.current;
    const capacity = getClanCastleCapacity(prev.buildings);
    sound.playTap();
    setState((curr) => ({
      ...curr,
      clanCastleReinforcements: {
        troops: {},
        count: 0,
        maxCount: capacity,
      },
    }));
    onNotify('Klan Qəsrindəki dəstək əsgərləri azad edildi.');
  };

  const handleCollectClanTreasury = () => {
    const prev = stateRef.current;
    const cc = prev.buildings.find((b) => b.type === 'clan_castle');
    const goldStored = Math.floor(prev.clanCastleLoot.gold || 0);
    const elixirStored = Math.floor(prev.clanCastleLoot.elixir || 0);
    if (goldStored <= 0 && elixirStored <= 0) {
      sound.playError();
      onNotify('Müharibə xəzinəsi boşdur.');
      return;
    }
    const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
    const takeGold = Math.min(Math.max(0, maxGold - prev.gold), goldStored);
    const takeElixir = Math.min(Math.max(0, maxElixir - prev.elixir), elixirStored);
    if (takeGold <= 0 && takeElixir <= 0) {
      sound.playError();
      onNotify('Qızıl və eliksir anbarların doludur!');
      return;
    }
    sound.playCoin();
    if (cc) {
      spawnFloatAt(
        cc.x,
        cc.y,
        2,
        2,
        `+${formatNumber(takeGold + takeElixir)}`,
        '#fde047'
      );
    }
    setState((curr) => {
      const caps = getResourceCapacities(curr.buildings);
      const gAv = Math.floor(curr.clanCastleLoot.gold || 0);
      const eAv = Math.floor(curr.clanCastleLoot.elixir || 0);
      const gTake = Math.min(Math.max(0, caps.maxGold - curr.gold), gAv);
      const eTake = Math.min(Math.max(0, caps.maxElixir - curr.elixir), eAv);
      return {
        ...curr,
        gold: curr.gold + gTake,
        elixir: curr.elixir + eTake,
        clanCastleLoot: {
          gold: gAv - gTake,
          elixir: eAv - eTake,
        },
      };
    });
    onNotify(
      `Xəzinədən yığıldı: +${formatNumber(takeGold)} qızıl · +${formatNumber(takeElixir)} eliksir`
    );
  };

  const handleBuyMedalItem = (item: MedalShopItem) => {
    if (state.warMedals < item.cost) {
      sound.playError();
      onNotify('Kifayət qədər müharibə medalı yoxdur.');
      return;
    }
    const isMagic =
      item.id === 'book_of_building' ||
      item.id === 'training_potion' ||
      item.id === 'resource_potion';
    if (isMagic && (state.magicItems[item.id as MagicItemType] || 0) >= MAX_MAGIC_ITEM_STACK) {
      sound.playError();
      onNotify('Bu sehrli əşya üçün çanta doludur (maks. 5).');
      return;
    }
    sound.playGem();
    setState((prev) => {
      const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(prev.buildings);
      let nextGold = prev.gold;
      let nextElixir = prev.elixir;
      let nextDarkElixir = prev.darkElixir;
      let nextGems = prev.gems;
      let nextSpells = prev.spells;
      let nextKing = prev.kingLevel;
      let nextQueen = prev.queenLevel;
      let nextWarden = prev.wardenLevel || 1;
      let nextBuildings = prev.buildings;
      let nextMagic = prev.magicItems;

      if (item.id === 'gold_bag') nextGold = Math.min(maxGold, prev.gold + 3500);
      if (item.id === 'elixir_jar') nextElixir = Math.min(maxElixir, prev.elixir + 3200);
      if (item.id === 'gem_chest') nextGems += 35;
      if (item.id === 'spell_pack') {
        nextSpells = {
          ...prev.spells,
          heal: prev.spells.heal + 1,
          rage: prev.spells.rage + 1,
          lightning: prev.spells.lightning + 1,
          freeze: prev.spells.freeze + 1,
          poison: prev.spells.poison + 1,
        };
      }
      if (item.id === 'king_hammer') nextKing = Math.min(8, prev.kingLevel + 1);
      if (item.id === 'queen_hammer') nextQueen = Math.min(8, prev.queenLevel + 1);
      if (item.id === 'warden_tome') nextWarden = Math.min(6, (prev.wardenLevel || 1) + 1);
      if (item.id === 'legendary_chest') {
        nextDarkElixir = Math.min(maxDarkElixir, prev.darkElixir + 650);
        nextGems += 50;
        nextMagic = {
          ...prev.magicItems,
          book_of_building: Math.min(MAX_MAGIC_ITEM_STACK, (prev.magicItems.book_of_building || 0) + 1),
        };
      }
      if (item.id === 'builder_hammer') {
        nextBuildings = prev.buildings.map((b) =>
          b.buildEndsAt
            ? { ...b, buildEndsAt: null, level: b.isNewBuild ? b.level : b.level + 1, isNewBuild: false }
            : b
        );
      }
      if (
        item.id === 'book_of_building' ||
        item.id === 'training_potion' ||
        item.id === 'resource_potion'
      ) {
        nextMagic = {
          ...prev.magicItems,
          [item.id]: Math.min(MAX_MAGIC_ITEM_STACK, (prev.magicItems[item.id] || 0) + 1),
        };
      }

      return {
        ...prev,
        warMedals: prev.warMedals - item.cost,
        gold: nextGold,
        elixir: nextElixir,
        darkElixir: nextDarkElixir,
        gems: nextGems,
        spells: nextSpells,
        kingLevel: nextKing,
        queenLevel: nextQueen,
        wardenLevel: nextWarden,
        buildings: nextBuildings,
        magicItems: nextMagic,
      };
    });
    onNotify(`${item.name} alındı!`);
  };

  const applySingleSeasonReward = (
    prev: GameState,
    tierNum: number,
    track: 'free' | 'gold'
  ): { next: GameState; label: string; soundKind: 'gems' | 'magic_item' | 'skin' | 'resource' } | null => {
    const pass = prev.seasonPass ?? createInitialSeasonPassState();
    const tier = SEASON_PASS_TIERS.find((t) => t.tier === tierNum);
    if (!tier || pass.points < tier.requiredPoints) return null;
    if (track === 'gold' && !pass.goldPassUnlocked) return null;
    if (track === 'free' && pass.claimedFree.includes(tierNum)) return null;
    if (track === 'gold' && pass.claimedGold.includes(tierNum)) return null;

    const reward = track === 'free' ? tier.free : tier.gold;
    const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(prev.buildings);
    let nextGold = prev.gold;
    let nextElixir = prev.elixir;
    let nextDark = prev.darkElixir;
    let nextGems = prev.gems;
    let nextMagic = prev.magicItems;
    let nextKingSkins = prev.unlockedKingSkins ?? ['classic'];
    let nextQueenSkins = prev.unlockedQueenSkins ?? ['classic'];
    let nextOre = (prev.heroOre ?? 0) + (reward.bonusOre ?? 0);
    let nextUnlockedEq = prev.unlockedEquipment ?? ['vampstache'];
    let nextUnlockedPets = prev.unlockedPets ?? [];
    let label = reward.label;
    let soundKind: 'gems' | 'magic_item' | 'skin' | 'resource' = 'resource';

    if (reward.bonusEquipment && !nextUnlockedEq.includes(reward.bonusEquipment)) {
      nextUnlockedEq = [...nextUnlockedEq, reward.bonusEquipment];
      label = `${label} + ${HERO_EQUIPMENT_DEFS[reward.bonusEquipment].name}`;
    } else if (reward.bonusEquipment) {
      nextOre += 25;
      label = `${label} (+25 Filiz)`;
    }
    if (reward.bonusPet && !nextUnlockedPets.includes(reward.bonusPet)) {
      nextUnlockedPets = [...nextUnlockedPets, reward.bonusPet];
      label = `${label} + ${HERO_PET_DEFS[reward.bonusPet].name}`;
    } else if (reward.bonusPet) {
      nextOre += 35;
      label = `${label} (+35 Filiz)`;
    }
    if (reward.bonusOre) {
      label = `${label} + ${reward.bonusOre} Filiz`;
    }

    if (reward.kind === 'gold') {
      nextGold = Math.min(maxGold, nextGold + (reward.amount ?? 0));
    } else if (reward.kind === 'elixir') {
      nextElixir = Math.min(maxElixir, nextElixir + (reward.amount ?? 0));
    } else if (reward.kind === 'dark_elixir') {
      nextDark = Math.min(maxDarkElixir, nextDark + (reward.amount ?? 0));
    } else if (reward.kind === 'gems') {
      nextGems += reward.amount ?? 0;
      soundKind = 'gems';
    } else if (reward.kind === 'magic_item' && reward.magicItem) {
      nextMagic = {
        ...nextMagic,
        [reward.magicItem]: Math.min(MAX_MAGIC_ITEM_STACK, (nextMagic[reward.magicItem] || 0) + 1),
      };
      soundKind = 'magic_item';
    } else if (reward.kind === 'king_skin' && reward.skinId) {
      const skinId = reward.skinId as KingSkinId;
      if (nextKingSkins.includes(skinId)) {
        const bonus = reward.fallbackGems ?? 55;
        nextGems += bonus;
        label = `+${bonus} Daş (${reward.label} artıq var)`;
        soundKind = 'gems';
      } else {
        nextKingSkins = Array.from(new Set([...nextKingSkins, skinId]));
        soundKind = 'skin';
      }
    } else if (reward.kind === 'queen_skin' && reward.skinId) {
      const skinId = reward.skinId as QueenSkinId;
      if (nextQueenSkins.includes(skinId)) {
        const bonus = reward.fallbackGems ?? 95;
        nextGems += bonus;
        label = `+${bonus} Daş (${reward.label} artıq var)`;
        soundKind = 'gems';
      } else {
        nextQueenSkins = Array.from(new Set([...nextQueenSkins, skinId]));
        soundKind = 'skin';
      }
    }

    return {
      label,
      soundKind,
      next: {
        ...prev,
        gold: nextGold,
        elixir: nextElixir,
        darkElixir: nextDark,
        gems: nextGems,
        heroOre: nextOre,
        unlockedEquipment: nextUnlockedEq,
        unlockedPets: nextUnlockedPets,
        magicItems: nextMagic,
        unlockedKingSkins: nextKingSkins,
        unlockedQueenSkins: nextQueenSkins,
        seasonPass: {
          ...pass,
          claimedFree: track === 'free' ? [...pass.claimedFree, tierNum] : pass.claimedFree,
          claimedGold: track === 'gold' ? [...pass.claimedGold, tierNum] : pass.claimedGold,
        },
      },
    };
  };

  const handleUnlockGoldPass = () => {
    const pass = state.seasonPass ?? createInitialSeasonPassState();
    if (pass.goldPassUnlocked) return;
    if (state.gems < SEASON_PASS_GOLD_COST_GEMS) {
      sound.playError();
      onNotify(`Qızıl Bilet üçün ${SEASON_PASS_GOLD_COST_GEMS} Daş lazımdır.`);
      return;
    }
    sound.playVictory();
    setState((prev) => ({
      ...prev,
      gems: prev.gems - SEASON_PASS_GOLD_COST_GEMS,
      seasonPass: {
        ...(prev.seasonPass ?? createInitialSeasonPassState()),
        goldPassUnlocked: true,
      },
    }));
    onPushNotification('Qızıl Bilet aktivdir!', 'Bütün Qızıl Sıra mükafatları açıldı.', 'village');
  };

  const handleClaimSeasonReward = (tier: number, track: 'free' | 'gold') => {
    const preview = applySingleSeasonReward(state, tier, track);
    if (!preview) {
      sound.playError();
      return null;
    }

    setState((prev) => applySingleSeasonReward(prev, tier, track)?.next ?? prev);
    sound.playRewardClaim(preview.soundKind);
    onNotify(`Mövsüm mükafatı alındı: ${preview.label}`);
    return { label: preview.label, soundKind: preview.soundKind };
  };

  const handleClaimAllSeasonRewards = () => {
    const claimedKeys: string[] = [];
    const claimedLabels: string[] = [];
    let sim = state;
    for (const tier of SEASON_PASS_TIERS) {
      const freeRes = applySingleSeasonReward(sim, tier.tier, 'free');
      if (freeRes) {
        sim = freeRes.next;
        claimedKeys.push(`${tier.tier}-free`);
        claimedLabels.push(freeRes.label);
      }
      const goldRes = applySingleSeasonReward(sim, tier.tier, 'gold');
      if (goldRes) {
        sim = goldRes.next;
        claimedKeys.push(`${tier.tier}-gold`);
        claimedLabels.push(goldRes.label);
      }
    }
    if (claimedKeys.length === 0) {
      sound.playError();
      return null;
    }

    setState((prev) => {
      let curr = prev;
      for (const tier of SEASON_PASS_TIERS) {
        const freeRes = applySingleSeasonReward(curr, tier.tier, 'free');
        if (freeRes) curr = freeRes.next;
        const goldRes = applySingleSeasonReward(curr, tier.tier, 'gold');
        if (goldRes) curr = goldRes.next;
      }
      return curr;
    });
    sound.playRewardClaim('bundle');
    onNotify(`${claimedKeys.length} mövsüm mükafatı inventara əlavə edildi!`);
    return { count: claimedKeys.length, claimedKeys, labels: claimedLabels };
  };

  const handleAttackCapitalDistrict = (districtId: ClanCapitalDistrictId) => {
    const cap = stateRef.current.clanCapital ?? createInitialClanCapitalState();
    const dist = cap.districts[districtId];
    if (!dist || dist.completed || cap.attacksLeft <= 0) {
      sound.playError();
      onNotify('Hücum haqqın qalmayıb və ya rayon artıq təmizlənib.');
      return;
    }
    sound.playTap();
    setCapitalOpen(false);
    setActiveWarTarget(null);
    setActiveCampaignStage(null);
    setActiveCapitalDistrict(districtId);
    setMode('raid');
  };

  const handleContributeCapitalDistrict = (districtId: ClanCapitalDistrictId) => {
    const prev = stateRef.current;
    const cap = prev.clanCapital ?? createInitialClanCapitalState();
    const dist = cap.districts[districtId];
    if (!dist || dist.level >= MAX_CAPITAL_DISTRICT_LEVEL || cap.capitalGold <= 0) {
      sound.playError();
      return;
    }
    const needed = Math.max(0, dist.upgradeCostGold - dist.upgradeProgressGold);
    const spend = Math.min(150, cap.capitalGold, Math.max(1, needed));
    const nextProgress = dist.upgradeProgressGold + spend;
    const leveledUp = nextProgress >= dist.upgradeCostGold;
    const nextLevel = leveledUp ? Math.min(MAX_CAPITAL_DISTRICT_LEVEL, dist.level + 1) : dist.level;
    const overflow = leveledUp ? Math.max(0, nextProgress - dist.upgradeCostGold) : nextProgress;

    if (leveledUp) sound.playUpgradeComplete();
    else sound.playCoin();

    setState((curr) => {
      const cCap = curr.clanCapital ?? createInitialClanCapitalState();
      const cDist = cCap.districts[districtId];
      return {
        ...curr,
        seasonPass: addSeasonPassPoints(curr.seasonPass, leveledUp ? 35 : 10, 'clan_capital'),
        clanCapital: {
          ...cCap,
          capitalGold: Math.max(0, cCap.capitalGold - spend),
          raidMedals: cCap.raidMedals + (leveledUp ? 20 : 0),
          districts: {
            ...cCap.districts,
            [districtId]: {
              ...cDist,
              level: nextLevel,
              upgradeProgressGold: nextLevel >= MAX_CAPITAL_DISTRICT_LEVEL ? 0 : overflow,
              upgradeCostGold:
                nextLevel >= MAX_CAPITAL_DISTRICT_LEVEL
                  ? cDist.upgradeCostGold
                  : getDistrictUpgradeCost(districtId, nextLevel + 1),
            },
          },
        },
      };
    });

    if (leveledUp) {
      onLogActivity('capital', `${CLAN_CAPITAL_DISTRICT_DEFS[districtId].name} yüksəldi!`, `Yeni səviyyə ${nextLevel} · +20 Hücum Medalı`);
      onNotify(`${CLAN_CAPITAL_DISTRICT_DEFS[districtId].name} Sv.${nextLevel} oldu! (+20 Medal)`);
    } else {
      onNotify(`${CLAN_CAPITAL_DISTRICT_DEFS[districtId].name} rayonuna +${spend} P.Qızıl yatırıldı.`);
    }
  };

  const handleStartNewCapitalWeekend = () => {
    sound.playUpgradeComplete();
    setState((curr) => {
      const cCap = curr.clanCapital ?? createInitialClanCapitalState();
      const baseDistricts = createInitialClanCapitalDistricts();
      const nextDistricts = { ...cCap.districts };
      for (const key of Object.keys(baseDistricts) as ClanCapitalDistrictId[]) {
        nextDistricts[key] = {
          ...cCap.districts[key],
          destructionPct: 0,
          starsEarned: 0,
          completed: false,
          buildingHpMap: {},
        };
      }
      return {
        ...curr,
        clanCapital: {
          ...cCap,
          weekendNumber: cCap.weekendNumber + 1,
          attacksLeft: CAPITAL_WEEKEND_ATTACKS,
          medalsEarnedThisWeekend: 0,
          capitalGoldEarnedThisWeekend: 0,
          districts: nextDistricts,
          districtReplays: {},
        },
      };
    });
    onNotify('Yeni Paytaxt Həftəsonu başladı!');
  };

  const handleClaimFreeCapitalForge = () => {
    const now = Date.now();
    const cap = stateRef.current.clanCapital ?? createInitialClanCapitalState();
    if (cap.lastFreeForgeAt && cap.lastFreeForgeAt + CAPITAL_FREE_FORGE_COOLDOWN_MS > now) {
      sound.playError();
      return;
    }
    sound.playRewardClaim('resource');
    setState((curr) => {
      const cCap = curr.clanCapital ?? createInitialClanCapitalState();
      return {
        ...curr,
        seasonPass: addSeasonPassPoints(curr.seasonPass, 15, 'clan_capital'),
        clanCapital: {
          ...cCap,
          capitalGold: cCap.capitalGold + CAPITAL_FREE_FORGE_AMOUNT,
          lastFreeForgeAt: now,
        },
      };
    });
    onNotify(`+${CAPITAL_FREE_FORGE_AMOUNT} Paytaxt Qızılı toplandı!`);
  };

  const handleStartCapitalForge = (recipe: CapitalForgeRecipe) => {
    const prev = stateRef.current;
    const cap = prev.clanCapital ?? createInitialClanCapitalState();
    if (cap.forgeSlots.length >= 2) {
      sound.playError();
      onNotify('Dəmirçixana ocaqları doludur (maksimum 2).');
      return;
    }
    const hasRes =
      recipe.id === 'gold'
        ? prev.gold >= recipe.costAmount
        : recipe.id === 'elixir'
        ? prev.elixir >= recipe.costAmount
        : prev.darkElixir >= recipe.costAmount;
    if (!hasRes) {
      sound.playError();
      onNotify('Kifayət qədər resurs yoxdur.');
      return;
    }
    sound.playTap();
    const now = Date.now();
    setState((curr) => {
      const cCap = curr.clanCapital ?? createInitialClanCapitalState();
      return {
        ...curr,
        gold: recipe.id === 'gold' ? curr.gold - recipe.costAmount : curr.gold,
        elixir: recipe.id === 'elixir' ? curr.elixir - recipe.costAmount : curr.elixir,
        darkElixir: recipe.id === 'dark_elixir' ? curr.darkElixir - recipe.costAmount : curr.darkElixir,
        clanCapital: {
          ...cCap,
          forgeSlots: [
            ...cCap.forgeSlots,
            {
              id: `forge-${now}-${Math.random().toString(36).slice(2, 6)}`,
              resource: recipe.id,
              capitalGoldReward: recipe.capitalGoldReward,
              startedAt: now,
              endsAt: now + recipe.durationSec * 1000,
            },
          ],
        },
      };
    });
    onNotify(`Paytaxt Qızılı istehsalı başladı (${recipe.durationSec}s).`);
  };

  const handleCollectCapitalForgeSlot = (slotId: string) => {
    const cap = stateRef.current.clanCapital ?? createInitialClanCapitalState();
    const slot = cap.forgeSlots.find((s) => s.id === slotId);
    if (!slot || slot.endsAt > Date.now()) return;
    sound.playCoin();
    setState((curr) => {
      const cCap = curr.clanCapital ?? createInitialClanCapitalState();
      return {
        ...curr,
        seasonPass: addSeasonPassPoints(curr.seasonPass, 20, 'clan_capital'),
        clanCapital: {
          ...cCap,
          capitalGold: cCap.capitalGold + slot.capitalGoldReward,
          forgeSlots: cCap.forgeSlots.filter((s) => s.id !== slotId),
        },
      };
    });
    onNotify(`+${slot.capitalGoldReward} Paytaxt Qızılı toplandı!`);
  };

  const handleFinishCapitalForgeWithGems = (slotId: string) => {
    const prev = stateRef.current;
    const cap = prev.clanCapital ?? createInitialClanCapitalState();
    const slot = cap.forgeSlots.find((s) => s.id === slotId);
    if (!slot) return;
    const remSec = Math.max(0, Math.ceil((slot.endsAt - Date.now()) / 1000));
    const gemCost = Math.max(2, Math.ceil(remSec / 8));
    if (prev.gems < gemCost) {
      sound.playError();
      onNotify('Daşın çatmır!');
      return;
    }
    sound.playUpgradeComplete();
    setState((curr) => {
      const cCap = curr.clanCapital ?? createInitialClanCapitalState();
      return {
        ...curr,
        gems: curr.gems - gemCost,
        seasonPass: addSeasonPassPoints(curr.seasonPass, 20, 'clan_capital'),
        clanCapital: {
          ...cCap,
          capitalGold: cCap.capitalGold + slot.capitalGoldReward,
          forgeSlots: cCap.forgeSlots.filter((s) => s.id !== slotId),
        },
      };
    });
    onNotify(`+${slot.capitalGoldReward} Paytaxt Qızılı dərhal toplandı!`);
  };

  const handleBuyCapitalMedalItem = (item: RaidMedalShopItem) => {
    const prev = stateRef.current;
    const cap = prev.clanCapital ?? createInitialClanCapitalState();
    if (cap.raidMedals < item.costMedals) {
      sound.playError();
      onNotify('Hücum Medalın çatmır!');
      return;
    }
    const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(prev.buildings);
    if (item.rewardKind === 'magic_item' && item.magicItem) {
      if ((prev.magicItems[item.magicItem] || 0) >= MAX_MAGIC_ITEM_STACK) {
        sound.playError();
        onNotify('Bu sehr əşyasından anbar doludur.');
        return;
      }
    }
    sound.playRewardClaim(item.rewardKind === 'gems' ? 'gems' : item.rewardKind === 'magic_item' ? 'magic_item' : 'resource');
    setState((curr) => {
      const cCap = curr.clanCapital ?? createInitialClanCapitalState();
      const next: GameState = {
        ...curr,
        clanCapital: {
          ...cCap,
          raidMedals: cCap.raidMedals - item.costMedals,
        },
      };
      if (item.rewardKind === 'gold') next.gold = Math.min(maxGold, curr.gold + (item.amount ?? 0));
      else if (item.rewardKind === 'elixir') next.elixir = Math.min(maxElixir, curr.elixir + (item.amount ?? 0));
      else if (item.rewardKind === 'dark_elixir') next.darkElixir = Math.min(maxDarkElixir, curr.darkElixir + (item.amount ?? 0));
      else if (item.rewardKind === 'hero_ore') next.heroOre = (curr.heroOre ?? 0) + (item.amount ?? 0);
      else if (item.rewardKind === 'gems') next.gems = curr.gems + (item.amount ?? 0);
      else if (item.rewardKind === 'magic_item' && item.magicItem) {
        next.magicItems = {
          ...curr.magicItems,
          [item.magicItem]: Math.min(MAX_MAGIC_ITEM_STACK, (curr.magicItems[item.magicItem] || 0) + 1),
        };
      }
      return next;
    });
    onLogActivity('capital', 'Medal Dükanından alış', `${item.name} (${item.costMedals} Medal)`);
    onNotify(`${item.name} alındı!`);
  };

  // ============================================================
  // CLAN GAMES CHALLENGE LADDER & TIER REWARDS
  // ============================================================
  const applyClanGamesReward = (curr: GameState, opt: ClanGamesRewardOption): GameState => {
    const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(curr.buildings);
    const next: GameState = { ...curr };
    if (opt.kind === 'gems') {
      next.gems = curr.gems + (opt.amount ?? 0);
    } else if (opt.kind === 'gold') {
      next.gold = Math.min(maxGold, curr.gold + (opt.amount ?? 0));
    } else if (opt.kind === 'elixir') {
      next.elixir = Math.min(maxElixir, curr.elixir + (opt.amount ?? 0));
    } else if (opt.kind === 'dark_elixir') {
      next.darkElixir = Math.min(maxDarkElixir, curr.darkElixir + (opt.amount ?? 0));
    } else if (opt.kind === 'ore') {
      next.heroOre = (curr.heroOre ?? 0) + (opt.amount ?? 0);
    } else if (opt.kind === 'magic_item' && opt.magicItem) {
      const cap = MAGIC_ITEM_DEFS[opt.magicItem]?.maxStack ?? MAX_MAGIC_ITEM_STACK;
      next.magicItems = {
        ...curr.magicItems,
        [opt.magicItem]: Math.min(cap, (curr.magicItems[opt.magicItem] || 0) + (opt.magicQty ?? 1)),
      };
    } else if (opt.kind === 'combo_book_ore') {
      const item = opt.magicItem ?? 'book_of_building';
      const cap = MAGIC_ITEM_DEFS[item]?.maxStack ?? MAX_MAGIC_ITEM_STACK;
      next.heroOre = (curr.heroOre ?? 0) + (opt.bonusOre ?? 55);
      next.magicItems = {
        ...curr.magicItems,
        [item]: Math.min(cap, (curr.magicItems[item] || 0) + (opt.magicQty ?? 1)),
      };
    }
    return next;
  };

  const handleStartClanChallenge = (challengeId: string) => {
    const prev = stateRef.current;
    const cg = prev.clanGames ?? createInitialClanGamesState();
    if (cg.activeChallenge) {
      sound.playError();
      onNotify('Əvvəlcə aktiv tapşırığı bitir və ya ləğv et.');
      return;
    }
    if (cg.personalPoints >= CLAN_GAMES_PERSONAL_CAP) {
      sound.playError();
      onNotify(`Şəxsi xal limitinə (${CLAN_GAMES_PERSONAL_CAP}) çatdın!`);
      return;
    }
    const def = CLAN_GAME_CHALLENGES.find((c) => c.id === challengeId);
    if (!def) return;
    sound.playTap();
    setState((curr) => {
      const base = curr.clanGames ?? createInitialClanGamesState();
      if (base.activeChallenge) return curr;
      return {
        ...curr,
        clanGames: {
          ...base,
          activeChallenge: {
            id: def.id,
            progress: 0,
            target: def.target,
            points: def.points,
            startedAt: Date.now(),
            completed: false,
          },
        },
      };
    });
    onNotify(`Klan tapşırığı başladı: ${def.title}`);
  };

  const handleAbandonClanChallenge = () => {
    const prev = stateRef.current;
    const cg = prev.clanGames ?? createInitialClanGamesState();
    if (!cg.activeChallenge) return;
    sound.playTap();
    const abandonId = cg.activeChallenge.id;
    setState((curr) => {
      const base = curr.clanGames ?? createInitialClanGamesState();
      const nextBoard = pickBoardChallenges([abandonId]);
      return {
        ...curr,
        clanGames: {
          ...base,
          activeChallenge: null,
          boardIds: nextBoard,
        },
      };
    });
    onNotify('Aktiv tapşırıq ləğv edildi, lövhə yeniləndi.');
  };

  const handleCompleteClanChallenge = () => {
    const prev = stateRef.current;
    const cg = prev.clanGames ?? createInitialClanGamesState();
    if (!cg.activeChallenge || !cg.activeChallenge.completed) return;
    const def = CLAN_GAME_CHALLENGES.find((c) => c.id === cg.activeChallenge!.id);
    const challengePts = def?.points ?? 250;
    const roomLeft = Math.max(0, CLAN_GAMES_PERSONAL_CAP - cg.personalPoints);
    const pointsGained = Math.min(roomLeft, challengePts);
    const teamSurge = Math.max(250, Math.round(pointsGained * 1.45));

    sound.playVictory();
    setState((curr) => {
      const base = curr.clanGames ?? createInitialClanGamesState();
      if (!base.activeChallenge || !base.activeChallenge.completed) return curr;
      const activeDef = CLAN_GAME_CHALLENGES.find((c) => c.id === base.activeChallenge!.id);
      const room = Math.max(0, CLAN_GAMES_PERSONAL_CAP - base.personalPoints);
      const gain = Math.min(room, activeDef?.points ?? challengePts);
      const nextBoard = pickBoardChallenges([base.activeChallenge.id]);
      return {
        ...curr,
        seasonPass: addSeasonPassPoints(curr.seasonPass, 30, 'quests'),
        clanGames: {
          ...base,
          personalPoints: base.personalPoints + gain,
          teamBonusPoints: base.teamBonusPoints + teamSurge,
          completedCount: base.completedCount + 1,
          activeChallenge: null,
          boardIds: nextBoard,
        },
      };
    });
    onLogActivity('clan', 'Klan Oyunları tapşırığı bitdi', `${def?.title ?? 'Tapşırıq'}: +${pointsGained} xal`);
    onNotify(`+${pointsGained} xal qazandın! Klan üzvləri də +${teamSurge} xal əlavə etdi.`);
  };

  const handleSelectClanGamesTierReward = (tier: number, rewardId: string) => {
    sound.playTap();
    setState((curr) => {
      const base = curr.clanGames ?? createInitialClanGamesState();
      return {
        ...curr,
        clanGames: {
          ...base,
          selectedTierRewards: {
            ...base.selectedTierRewards,
            [tier]: rewardId,
          },
        },
      };
    });
  };

  const handleClaimClanGamesTier = (tier: number) => {
    const prev = stateRef.current;
    const cg = prev.clanGames ?? createInitialClanGamesState();
    const tierDef = CLAN_GAMES_TIERS.find((t) => t.tier === tier);
    if (!tierDef) return;
    if (cg.personalPoints <= 0) {
      sound.playError();
      onNotify('Mükafat götürmək üçün ən azı 1 Klan tapşırığı tamamla.');
      return;
    }
    if (getClanGamesTotalPoints(cg) < tierDef.requiredTeamPoints || cg.claimedTiers.includes(tier)) {
      sound.playError();
      return;
    }
    const chosenId = cg.selectedTierRewards[tier] ?? tierDef.choices[0].id;
    const reward = tierDef.choices.find((c) => c.id === chosenId) ?? tierDef.choices[0];

    sound.playRewardClaim(reward.kind === 'gems' ? 'gems' : reward.kind === 'magic_item' ? 'magic_item' : 'bundle');
    setState((curr) => {
      const base = curr.clanGames ?? createInitialClanGamesState();
      if (base.personalPoints <= 0 || base.claimedTiers.includes(tier)) return curr;
      if (getClanGamesTotalPoints(base) < tierDef.requiredTeamPoints) return curr;
      const selId = base.selectedTierRewards[tier] ?? tierDef.choices[0].id;
      const opt = tierDef.choices.find((c) => c.id === selId) ?? tierDef.choices[0];
      const rewarded = applyClanGamesReward(curr, opt);
      return {
        ...rewarded,
        clanGames: {
          ...base,
          claimedTiers: [...base.claimedTiers, tier],
        },
      };
    });
    onLogActivity('magic', `Klan Oyunları ${tierDef.roman} mərhələsi`, `${reward.label} götürüldü.`);
    onNotify(`Mərhələ ${tierDef.roman} mükafatı alındı: ${reward.label}!`);
  };

  const handleClaimClanGamesBonusPick = (tier: number, rewardId: string) => {
    const prev = stateRef.current;
    const cg = prev.clanGames ?? createInitialClanGamesState();
    const tierDef = CLAN_GAMES_TIERS.find((t) => t.tier === tier);
    if (!tierDef) return;
    if (cg.personalPoints < CLAN_GAMES_BONUS_PICK_POINTS || cg.bonusPickRewardId) {
      sound.playError();
      return;
    }
    if (getClanGamesTotalPoints(cg) < tierDef.requiredTeamPoints) {
      sound.playError();
      return;
    }
    const reward = tierDef.choices.find((c) => c.id === rewardId);
    if (!reward) return;

    sound.playVictory();
    setState((curr) => {
      const base = curr.clanGames ?? createInitialClanGamesState();
      if (base.personalPoints < CLAN_GAMES_BONUS_PICK_POINTS || base.bonusPickRewardId) return curr;
      const rewarded = applyClanGamesReward(curr, reward);
      return {
        ...rewarded,
        clanGames: {
          ...base,
          bonusPickTier: tier,
          bonusPickRewardId: reward.id,
        },
      };
    });
    onLogActivity('magic', 'Klan Oyunları Bonus Seçim!', `${tierDef.roman} mərhələsindən ${reward.label} alındı.`);
    onNotify(`Bonus Mükafat alındı: ${reward.label}!`);
  };

  const handleStartNewClanGamesSeason = () => {
    sound.playUpgradeComplete();
    setState((curr) => {
      const base = curr.clanGames ?? createInitialClanGamesState();
      return {
        ...curr,
        clanGames: createInitialClanGamesState(base.seasonNumber + 1),
      };
    });
    onNotify('Yeni Klan Oyunları mövsümü başladı!');
  };

  const seasonAlertCount = getUnclaimedSeasonPassCount(state.seasonPass);
  const clanGamesAlertCount = getClanGamesAlertCount(state.clanGames);

  if (mode === 'raid' || mode === 'defense') {
    const capState = state.clanCapital ?? createInitialClanCapitalState();
    const capLoadout = activeCapitalDistrict ? getCapitalRaidLoadout(capState.districts) : null;
    const capDistrictState = activeCapitalDistrict ? capState.districts[activeCapitalDistrict] : null;
    const capBase =
      activeCapitalDistrict && capDistrictState
        ? getCapitalDistrictTemplate(activeCapitalDistrict, capState.weekendNumber, capDistrictState.level)
        : null;

    return (
      <RaidView
        availableArmy={capLoadout ? capLoadout.army : state.army}
        troopLevels={state.troopLevels}
        superTroopBoosts={state.superTroopBoosts}
        spellLevels={state.spellLevels}
        kingLevel={state.kingLevel}
        queenLevel={state.queenLevel}
        wardenLevel={state.wardenLevel || 1}
        championLevel={state.championLevel || 1}
        townHallLevel={getTownHallLevel(state.buildings)}
        kingSkin={state.kingSkin || 'classic'}
        queenSkin={state.queenSkin || 'classic'}
        equipmentLevels={state.equipmentLevels}
        equippedEquipment={state.equippedEquipment}
        petLevels={state.petLevels}
        equippedPets={state.equippedPets}
        availableSpells={capLoadout ? capLoadout.spells : state.spells}
        availableSieges={mode === 'raid' && !capLoadout ? state.siegeMachines : undefined}
        siegeLevels={state.siegeLevels}
        clanCastleTroops={state.clanCastleReinforcements.troops}
        playerBuildings={mode === 'defense' ? state.buildings : undefined}
        isDefenseMode={mode === 'defense'}
        warTarget={
          mode === 'raid' && activeWarTarget
            ? { slotId: activeWarTarget.id, base: activeWarTarget.base }
            : null
        }
        campaignTarget={
          mode === 'raid' && activeCampaignStage
            ? { stageId: activeCampaignStage.id, base: activeCampaignStage.base }
            : null
        }
        capitalTarget={
          mode === 'raid' && activeCapitalDistrict && capDistrictState && capBase
            ? {
                districtId: activeCapitalDistrict,
                districtName: capDistrictState.name,
                base: capBase,
                initialBuildingHpMap: capDistrictState.buildingHpMap,
              }
            : null
        }
        isNight={isNight}
        onSaveBattlePhoto={onSaveBattlePhoto}
        savedPhotoReplayIds={(state.battleGallery ?? []).map((c) => c.replayId).filter(Boolean) as string[]}
        onCompleteRaid={handleCompleteRaid}
        onExitWithoutAttack={() => {
          sound.playTap();
          const wasWar = Boolean(activeWarTarget);
          const wasCampaign = Boolean(activeCampaignStage);
          const wasCapital = Boolean(activeCapitalDistrict);
          setActiveWarTarget(null);
          setActiveCampaignStage(null);
          setActiveCapitalDistrict(null);
          setMode('village');
          if (wasWar) setWarOpen(true);
          else if (wasCampaign) setCampaignOpen(true);
          else if (wasCapital) setCapitalOpen(true);
        }}
      />
    );
  }

  const warAlert =
    (state.warLeague.status === 'completed' && !state.warLeague.rewardsClaimed) ||
    state.warLeague.status === 'prep' ||
    (state.warLeague.status === 'active' && state.warLeague.attacksLeft > 0);

  return (
    <div className="relative h-full w-full">
      <VillageView
        state={state}
        nowMs={nowMs}
        isNight={isNight}
        selectedBuildingId={selectedBuildingId}
        onSelectBuilding={setSelectedBuildingId}
        selectedObstacleId={selectedObstacleId}
        onSelectObstacle={setSelectedObstacleId}
        placingType={placingType}
        movingBuildingId={movingBuildingId}
        wallPaintActive={wallPaintActive}
        onPaintWallAt={handlePaintWallAt}
        onCancelMode={() => {
          sound.playTap();
          setPlacingType(null);
          setMovingBuildingId(null);
          setWallPaintActive(false);
        }}
        onPlaceAt={handlePlaceAt}
        onMoveAt={handleMoveAt}
        onStartMove={(id) => {
          sound.playTap();
          setPlacingType(null);
          setWallPaintActive(false);
          setMovingBuildingId(id);
        }}
        onCollectBuilding={handleCollectBuilding}
        onCollectAll={handleCollectAll}
        onToggleAutoCollect={handleToggleAutoCollect}
        onBatchBoostResources={handleBatchBoostResources}
        onUpgradeBuilding={handleUpgradeBuilding}
        onUpgradeNextAffordable={handleUpgradeNextAffordable}
        onUseWallRing={handleUpgradeWallWithRing}
        onFinishBuildWithGems={handleFinishBuildWithGems}
        onUseBookOnBuilding={(id) => handleUseMagicItem('book_of_building', id)}
        onDemolishBuilding={handleDemolishBuilding}
        onToggleInfernoMode={handleToggleInfernoMode}
        onToggleXbowMode={handleToggleXbowMode}
        onClearObstacle={handleClearObstacle}
        onOpenBuildShop={() => {
          sound.playTap();
          setWallPaintActive(false);
          setBuildShopOpen(true);
        }}
        onOpenTrainDrawer={() => {
          sound.playTap();
          setWallPaintActive(false);
          setTrainInitialTab('army');
          setTrainOpen(true);
        }}
        onOpenWorkshop={() => {
          sound.playTap();
          setWallPaintActive(false);
          setTrainInitialTab('siege');
          setTrainOpen(true);
        }}
        onOpenLaboratory={() => {
          sound.playTap();
          setWallPaintActive(false);
          setLabOpen(true);
        }}
        onOpenMagicItems={() => {
          sound.playTap();
          setMagicOpen(true);
        }}
        onOpenQuests={() => {
          sound.playTap();
          setQuestsOpen(true);
        }}
        questAlertCount={questAlertCount}
        onOpenSeasonPass={() => {
          sound.playTap();
          setSeasonPassOpen(true);
        }}
        seasonAlertCount={seasonAlertCount}
        onOpenClanGames={() => {
          sound.playTap();
          setClanGamesOpen(true);
        }}
        clanGamesAlertCount={clanGamesAlertCount}
        onOpenWarLeague={() => {
          sound.playTap();
          setWarOpen(true);
        }}
        warAlert={warAlert}
        onOpenClanCapital={() => {
          sound.playTap();
          setCapitalOpen(true);
        }}
        capitalAlert={(() => {
          const cap = state.clanCapital;
          if (!cap) return false;
          const freeReady = !cap.lastFreeForgeAt || cap.lastFreeForgeAt + CAPITAL_FREE_FORGE_COOLDOWN_MS <= nowMs;
          const forgeDone = cap.forgeSlots.some((s) => s.endsAt <= nowMs);
          return freeReady || forgeDone;
        })()}
        onOpenClanCastle={() => {
          sound.playTap();
          setClanCastleOpen(true);
        }}
        onOpenLayoutEditor={() => {
          sound.playTap();
          setSelectedBuildingId(null);
          setSelectedObstacleId(null);
          setLayoutOpen(true);
        }}
        onOpenCampaign={() => {
          sound.playTap();
          setSelectedBuildingId(null);
          setSelectedObstacleId(null);
          setCampaignOpen(true);
        }}
        campaignAlert={GOBLIN_CAMPAIGN_STAGES.some(
          (s) =>
            (state.campaignProgress[s.id] || 0) >= 3 &&
            !state.campaignClaimedChests.includes(s.id)
        )}
        onOpenRaid={() => {
          sound.playTap();
          setSelectedBuildingId(null);
          setSelectedObstacleId(null);
          setPlacingType(null);
          setMovingBuildingId(null);
          setActiveWarTarget(null);
          setActiveCampaignStage(null);
          setMode('raid');
        }}
        floatingTexts={floatingTexts}
      />

      {buildShopOpen && (
        <BuildDrawer
          buildings={state.buildings}
          gold={state.gold}
          elixir={state.elixir}
          buildersBusy={buildersBusy}
          buildersTotal={buildersTotal}
          onStartPlace={(type) => {
            sound.playTap();
            setBuildShopOpen(false);
            setSelectedBuildingId(null);
            setSelectedObstacleId(null);
            setMovingBuildingId(null);
            setPlacingType(type);
          }}
          onClose={() => setBuildShopOpen(false)}
        />
      )}

      {trainOpen && (
        <TrainDrawer
          buildings={state.buildings}
          army={state.army}
          troopLevels={state.troopLevels}
          superTroopBoosts={state.superTroopBoosts}
          kingLevel={state.kingLevel}
          queenLevel={state.queenLevel}
          wardenLevel={state.wardenLevel || 1}
          championLevel={state.championLevel || 1}
          kingSkin={state.kingSkin || 'classic'}
          queenSkin={state.queenSkin || 'classic'}
          unlockedKingSkins={state.unlockedKingSkins || ['classic']}
          unlockedQueenSkins={state.unlockedQueenSkins || ['classic']}
          spells={state.spells}
          trainingQueue={state.trainingQueue}
          gold={state.gold}
          elixir={state.elixir}
          darkElixir={state.darkElixir}
          gems={state.gems}
          trainingBoostEndsAt={state.magicBoosts.trainingBoostEndsAt}
          trainingPotionCount={state.magicItems.training_potion || 0}
          nowMs={nowMs}
          heroOre={state.heroOre ?? 0}
          unlockedEquipment={state.unlockedEquipment ?? ['vampstache']}
          equipmentLevels={state.equipmentLevels ?? {}}
          equippedEquipment={state.equippedEquipment ?? {}}
          unlockedPets={state.unlockedPets ?? []}
          petLevels={state.petLevels ?? {}}
          equippedPets={state.equippedPets ?? {}}
          siegeMachines={state.siegeMachines}
          siegeLevels={state.siegeLevels}
          initialTab={trainInitialTab}
          onTrainTroop={handleTrainTroop}
          onCancelQueued={handleCancelQueued}
          onFinishQueueWithGems={handleFinishQueueWithGems}
          onUseTrainingPotion={() => handleUseMagicItem('training_potion')}
          onCraftSpell={handleCraftSpell}
          onCraftSiege={handleCraftSiege}
          onOpenLaboratory={() => {
            sound.playTap();
            setTrainOpen(false);
            setLabOpen(true);
          }}
          onUpgradeKing={handleUpgradeKing}
          onUpgradeQueen={handleUpgradeQueen}
          onUpgradeWarden={handleUpgradeWarden}
          onUpgradeChampion={handleUpgradeChampion}
          onSelectKingSkin={handleSelectKingSkin}
          onSelectQueenSkin={handleSelectQueenSkin}
          onUnlockEquipment={handleUnlockEquipment}
          onEquipEquipment={handleEquipEquipment}
          onUpgradeEquipment={handleUpgradeEquipment}
          onUnlockPet={handleUnlockPet}
          onAssignPet={handleAssignPet}
          onUpgradePet={handleUpgradePet}
          onClose={() => setTrainOpen(false)}
        />
      )}

      {labOpen && (
        <LaboratoryDrawer
          buildings={state.buildings}
          troopLevels={state.troopLevels}
          spellLevels={state.spellLevels}
          siegeLevels={state.siegeLevels}
          army={state.army}
          activeResearch={state.activeResearch}
          superTroopBoosts={state.superTroopBoosts}
          elixir={state.elixir}
          darkElixir={state.darkElixir}
          gems={state.gems}
          nowMs={nowMs}
          onStartResearch={handleStartResearch}
          onFinishResearchWithGems={handleFinishResearchWithGems}
          onActivateSuperTroop={handleActivateSuperTroop}
          onDeactivateSuperTroop={handleDeactivateSuperTroop}
          onClose={() => setLabOpen(false)}
        />
      )}

      {magicOpen && (
        <MagicItemsDrawer
          state={state}
          nowMs={nowMs}
          onUseMagicItem={(type) => handleUseMagicItem(type)}
          onClose={() => setMagicOpen(false)}
        />
      )}

      {questsOpen && (
        <QuestsDrawer
          state={state}
          onClaimDaily={handleClaimDaily}
          onClaimAchievement={handleClaimAchievement}
          onClaimStarBonus={handleClaimStarBonus}
          onStartDefenseTest={() => {
            sound.playTap();
            setSelectedBuildingId(null);
            setSelectedObstacleId(null);
            setMode('defense');
          }}
          onClose={() => setQuestsOpen(false)}
        />
      )}

      {seasonPassOpen && (
        <SeasonPassModal
          state={state}
          onUnlockGoldPass={handleUnlockGoldPass}
          onClaimReward={handleClaimSeasonReward}
          onClaimAll={handleClaimAllSeasonRewards}
          onClose={() => setSeasonPassOpen(false)}
        />
      )}

      {clanGamesOpen && (
        <ClanGamesModal
          state={state}
          onStartChallenge={handleStartClanChallenge}
          onAbandonChallenge={handleAbandonClanChallenge}
          onCompleteChallenge={handleCompleteClanChallenge}
          onSelectTierReward={handleSelectClanGamesTierReward}
          onClaimTier={handleClaimClanGamesTier}
          onClaimBonusPick={handleClaimClanGamesBonusPick}
          onStartNewSeason={handleStartNewClanGamesSeason}
          onClose={() => setClanGamesOpen(false)}
        />
      )}

      {warOpen && (
        <ClanWarModal
          state={state}
          nowMs={nowMs}
          onStartMatchmaking={handleStartMatchmaking}
          onFinishMatchmaking={handleFinishMatchmaking}
          onStartWarBattle={handleStartWarBattle}
          onAttackSlot={handleAttackWarSlot}
          onClaimWarRewards={handleClaimWarRewards}
          onAdvanceTournamentRound={handleAdvanceTournamentRound}
          onBuyMedalItem={handleBuyMedalItem}
          onOpenClanCastle={() => {
            sound.playTap();
            setWarOpen(false);
            setClanCastleOpen(true);
          }}
          onOpenTrainDrawer={() => {
            sound.playTap();
            setWarOpen(false);
            setTrainOpen(true);
          }}
          onClose={() => setWarOpen(false)}
        />
      )}

      {capitalOpen && (
        <ClanCapitalModal
          state={state}
          nowMs={nowMs}
          isNight={isNight}
          onAttackDistrict={handleAttackCapitalDistrict}
          onContributeDistrict={handleContributeCapitalDistrict}
          onStartNewWeekend={handleStartNewCapitalWeekend}
          onClaimFreeForge={handleClaimFreeCapitalForge}
          onStartForge={handleStartCapitalForge}
          onCollectForgeSlot={handleCollectCapitalForgeSlot}
          onFinishForgeWithGems={handleFinishCapitalForgeWithGems}
          onBuyMedalItem={handleBuyCapitalMedalItem}
          onClose={() => setCapitalOpen(false)}
        />
      )}

      {clanCastleOpen && (
        <ClanCastleModal
          state={state}
          onRequestReinforcements={handleRequestReinforcements}
          onDismissReinforcements={handleDismissReinforcements}
          onCollectTreasury={handleCollectClanTreasury}
          onClose={() => setClanCastleOpen(false)}
        />
      )}

      {layoutOpen && (
        <LayoutEditorModal
          state={state}
          wallPaintActive={wallPaintActive}
          onSaveSlot={handleSaveLayoutSlot}
          onLoadSlot={handleLoadLayoutSlot}
          onApplyPreset={handleApplyLayoutPreset}
          onToggleWallPaint={() => {
            sound.playTap();
            setLayoutOpen(false);
            setPlacingType(null);
            setMovingBuildingId(null);
            setWallPaintActive((v) => !v);
          }}
          onUpgradeAllWalls={handleUpgradeAllWalls}
          onClose={() => setLayoutOpen(false)}
        />
      )}

      {campaignOpen && (
        <CampaignModal
          state={state}
          onAttackStage={(stage) => {
            sound.playTap();
            setCampaignOpen(false);
            setActiveWarTarget(null);
            setActiveCampaignStage(stage);
            setMode('raid');
          }}
          onClaimChest={handleClaimCampaignChest}
          onWatchReplay={(replay) => {
            sound.playTap();
            setWatchingReplay(replay);
          }}
          onShareReplayToClan={(replay) => {
            sound.playTap();
            onShareReplayToClan(replay);
          }}
          onClose={() => setCampaignOpen(false)}
        />
      )}

      {watchingReplay && (
        <ReplayModal
          replay={watchingReplay}
          isNight={isNight}
          onSaveBattlePhoto={onSaveBattlePhoto}
          isSavedToGallery={(state.battleGallery ?? []).some((c) => c.replayId === watchingReplay.id)}
          onClose={() => setWatchingReplay(null)}
        />
      )}
    </div>
  );
}
