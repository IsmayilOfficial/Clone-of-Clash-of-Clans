import { useEffect, useRef, useState } from 'react';
import {
  ACHIEVEMENT_DEFS,
  BUILDING_DEFS,
  canPlaceBuildingAt,
  DAILY_QUEST_DEFS,
  formatNumber,
  getArmyCapacity,
  getArmyUsed,
  getBuilderCapacity,
  getBuildingBuildTime,
  getBuildingUpgradeCost,
  getCollectorCapacity,
  getCollectorRatePerMinute,
  getGemCostForSeconds,
  getKingStats,
  getResourceCapacities,
  getTotalSpellsCount,
  getTownHallLevel,
  getTrainingSpeedMultiplier,
  getTroopScaledStats,
  GRID_COLS,
  GRID_ROWS,
  MAX_SPELLS_CAPACITY,
  SPELL_DEFS,
  TROOP_DEFS,
} from '../../game/config';
import { sound } from '../../game/sound';
import type {
  ArmyCounts,
  BuildingType,
  FloatingText,
  GameState,
  RaidSummary,
  SpellCounts,
  SpellType,
  TroopType,
  WarTargetSlot,
} from '../../game/types';
import {
  computeWarRewards,
  generateWarMatch,
  getLeagueForTrophies,
  type MedalShopItem,
} from '../../game/warLeague';
import { BuildDrawer } from './BuildDrawer';
import { ClanWarModal } from './ClanWarModal';
import { QuestsDrawer } from './QuestsDrawer';
import { RaidView } from './RaidView';
import { TrainDrawer } from './TrainDrawer';
import { VillageView } from './VillageView';

interface ClashGameProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  mode: 'village' | 'raid' | 'defense';
  setMode: (mode: 'village' | 'raid' | 'defense') => void;
  isNight: boolean;
  backSignal: number;
  openDrawerSignal?: 'quests' | 'army' | null;
  onClearDrawerSignal?: () => void;
  onPushNotification: (title: string, body: string, action?: 'village' | 'quests' | 'army') => void;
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
  onNotify,
}: ClashGameProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [selectedObstacleId, setSelectedObstacleId] = useState<string | null>(null);
  const [placingType, setPlacingType] = useState<BuildingType | null>(null);
  const [movingBuildingId, setMovingBuildingId] = useState<string | null>(null);
  const [buildShopOpen, setBuildShopOpen] = useState(false);
  const [trainOpen, setTrainOpen] = useState(false);
  const [questsOpen, setQuestsOpen] = useState(false);
  const [warOpen, setWarOpen] = useState(false);
  const [activeWarTarget, setActiveWarTarget] = useState<WarTargetSlot | null>(null);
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
    onClearDrawerSignal?.();
  }, [openDrawerSignal, onClearDrawerSignal]);

  // Respond to Android hardware Back button
  useEffect(() => {
    if (backSignal === 0) return;
    if (buildShopOpen) setBuildShopOpen(false);
    else if (trainOpen) setTrainOpen(false);
    else if (questsOpen) setQuestsOpen(false);
    else if (warOpen) setWarOpen(false);
    else if (placingType || movingBuildingId) {
      setPlacingType(null);
      setMovingBuildingId(null);
    } else if (selectedBuildingId || selectedObstacleId) {
      setSelectedBuildingId(null);
      setSelectedObstacleId(null);
    } else if (mode === 'raid' || mode === 'defense') {
      setActiveWarTarget(null);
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

          if ((nextB.type === 'gold_mine' || nextB.type === 'elixir_collector') && !nextB.buildEndsAt) {
            const ratePerSec = getCollectorRatePerMinute(nextB.type, nextB.level) / 60;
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

        let nextArmy = prev.army;
        let nextQueue = prev.trainingQueue;
        let nextDaily = prev.dailyQuests;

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
              ...prev.dailyQuests,
              troopsTrained: prev.dailyQuests.troopsTrained + completed.length,
            };
          }
        }

        if (!changed) return prev;
        return {
          ...prev,
          buildings: nextBuildings,
          army: nextArmy,
          trainingQueue: nextQueue,
          dailyQuests: nextDaily,
        };
      });

      if (completedBuildName) {
        sound.playUpgradeComplete();
        onPushNotification('İnşaat tamamlandı!', `${completedBuildName} artıq hazırdır.`, 'village');
      } else if (trainedDoneCount > 0) {
        sound.playTrain();
      }

      setFloatingTexts((prevFloats) => prevFloats.filter((f) => current - f.createdAt < 950));
    }, 500);

    return () => window.clearInterval(id);
  }, [setState, onPushNotification]);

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
          buildings: curr.buildings.map((b) =>
            b.id === id ? { ...b, storedResource: b.storedResource - take } : b
          ),
        };
      });
    }
  };

  const handleCollectAll = () => {
    const prev = stateRef.current;
    const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
    let nextGold = prev.gold;
    let nextElixir = prev.elixir;
    let goldGained = 0;
    let elixirGained = 0;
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
      return b;
    });

    if (goldGained === 0 && elixirGained === 0) {
      sound.playError();
      onNotify('Anbarlar doludur və ya yığılacaq resurs yoxdur.');
      return;
    }

    const nextState: GameState = {
      ...prev,
      gold: nextGold,
      elixir: nextElixir,
      dailyQuests: {
        ...prev.dailyQuests,
        resourcesCollected: prev.dailyQuests.resourcesCollected + goldGained + elixirGained,
      },
      buildings: nextBuildings,
    };
    stateRef.current = nextState;
    setState(nextState);

    for (const fl of floats) {
      spawnFloatAt(fl.x, fl.y, 1, 1, fl.text, fl.color);
    }
    if (goldGained >= elixirGained) sound.playCoin();
    else sound.playElixir();
    onNotify(`Yığıldı: +${formatNumber(goldGained)} qızıl · +${formatNumber(elixirGained)} eliksir`);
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
      stats: { ...prev.stats, totalUpgrades: prev.stats.totalUpgrades + 1 },
      buildings: prev.buildings.map((item) =>
        item.id === id
          ? { ...item, buildEndsAt: Date.now() + time * 1000, isNewBuild: false }
          : item
      ),
    }));
    onNotify(`${def.name} təkmilləşdirilir!`);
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
      stats: { ...prev.stats, obstaclesCleared: prev.stats.obstaclesCleared + 1 },
      obstacles: prev.obstacles.filter((o) => o.id !== id),
    }));
    onNotify(`Təmizləndi! +${obs.gemReward} bonus daş qazandın!`);
  };

  const handleTrainTroop = (type: TroopType, count = 1) => {
    const prev = stateRef.current;
    const cap = getArmyCapacity(prev.buildings);
    const speedMult = getTrainingSpeedMultiplier(prev.buildings);
    const def = TROOP_DEFS[type];
    const effectiveTimeMs = Math.max(1000, (def.trainTime / speedMult) * 1000);

    let used = getArmyUsed(prev.army, prev.trainingQueue);
    let elixir = prev.elixir;
    const newItems = [...prev.trainingQueue];
    let added = 0;

    for (let i = 0; i < count; i++) {
      if (used + def.housing > cap || elixir < def.elixirCost) break;
      const baseStart = newItems.length > 0 ? newItems[newItems.length - 1].endsAt : Date.now();
      newItems.push({
        id: `tq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${i}`,
        type,
        startedAt: baseStart,
        endsAt: baseStart + effectiveTimeMs,
      });
      used += def.housing;
      elixir -= def.elixirCost;
      added += 1;
    }

    if (added === 0) {
      sound.playError();
      onNotify(used + def.housing > cap ? 'Ordu Düşərgəsi doludur!' : 'Eliksirin çatmır!');
      return;
    }

    sound.playTrain();
    const nextState: GameState = { ...prev, elixir, trainingQueue: newItems };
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

  const handleUpgradeTroop = (type: TroopType) => {
    const lv = state.troopLevels[type] || 1;
    const thLevel = getTownHallLevel(state.buildings);
    const maxLv = Math.min(5, thLevel);
    if (lv >= maxLv) return;
    const cost = getTroopScaledStats(type, lv).upgradeCost;
    if (state.elixir < cost) {
      sound.playError();
      onNotify('Eliksirin çatmır!');
      return;
    }
    sound.playUpgradeComplete();
    setState((prev) => ({
      ...prev,
      elixir: prev.elixir - cost,
      troopLevels: { ...prev.troopLevels, [type]: lv + 1 },
    }));
    onNotify(`${TROOP_DEFS[type].name} Sv. ${lv + 1} oldu!`);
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
    onNotify(`Barbar Kralı Sv. ${state.kingLevel + 1} oldu!`);
  };

  const handleCancelQueued = (itemId: string) => {
    sound.playTap();
    setState((prev) => {
      const target = prev.trainingQueue.find((i) => i.id === itemId);
      if (!target) return prev;
      const { maxElixir } = getResourceCapacities(prev.buildings);
      const refund = TROOP_DEFS[target.type].elixirCost;
      const speedMult = getTrainingSpeedMultiplier(prev.buildings);

      const filtered = prev.trainingQueue.filter((i) => i.id !== itemId);
      let cursor = Date.now();
      const repacked = filtered.map((item) => {
        const durMs = Math.max(1000, (TROOP_DEFS[item.type].trainTime / speedMult) * 1000);
        const remStart = Math.max(cursor, item.startedAt <= Date.now() ? Date.now() : cursor);
        const remDur = item.startedAt <= Date.now() ? Math.max(200, item.endsAt - Date.now()) : durMs;
        cursor = remStart + remDur;
        return { ...item, startedAt: remStart, endsAt: cursor };
      });

      return {
        ...prev,
        elixir: Math.min(maxElixir, prev.elixir + refund),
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

  const handleClaimDaily = (questId: string) => {
    const q = DAILY_QUEST_DEFS.find((item) => item.id === questId);
    if (!q || state.dailyQuests.claimedIds.includes(questId) || q.getValue(state) < q.target) return;
    sound.playGem();
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      return {
        ...prev,
        gold: Math.min(maxGold, prev.gold + q.rewardGold),
        elixir: Math.min(maxElixir, prev.elixir + q.rewardElixir),
        gems: prev.gems + q.rewardGems,
        dailyQuests: {
          ...prev.dailyQuests,
          claimedIds: [...prev.dailyQuests.claimedIds, questId],
        },
      };
    });
    onNotify(`Mükafat alındı! +${q.rewardGems} daş`);
  };

  const handleClaimAchievement = (achId: string) => {
    const a = ACHIEVEMENT_DEFS.find((item) => item.id === achId);
    if (!a || state.stats.claimedAchievements.includes(achId) || a.getValue(state) < a.target) return;
    sound.playGem();
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      return {
        ...prev,
        gold: Math.min(maxGold, prev.gold + a.rewardGold),
        elixir: Math.min(maxElixir, prev.elixir + a.rewardElixir),
        gems: prev.gems + a.rewardGems,
        stats: {
          ...prev.stats,
          claimedAchievements: [...prev.stats.claimedAchievements, achId],
        },
      };
    });
    onNotify(`Nailiyyət mükafatı: +${a.rewardGems} daş!`);
  };

  const handleClaimStarBonus = () => {
    if (state.starBonusStars < 5) return;
    sound.playVictory();
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      return {
        ...prev,
        gold: Math.min(maxGold, prev.gold + 2500),
        elixir: Math.min(maxElixir, prev.elixir + 2200),
        gems: prev.gems + 25,
        starBonusStars: 0,
        starBonusChestsClaimed: prev.starBonusChestsClaimed + 1,
      };
    });
    onPushNotification('Ulduz Sandığı açıldı!', '+2 500 qızıl, +2 200 eliksir və +25 daş!', 'quests');
  };

  const handleCompleteRaid = (
    summary: RaidSummary,
    remainingArmy: ArmyCounts,
    remainingSpells: SpellCounts
  ) => {
    const prev = stateRef.current;
    const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
    const nextStarProgress = summary.isDefense
      ? prev.starBonusStars
      : Math.min(5, prev.starBonusStars + summary.stars);
    const starChestReady = !summary.isDefense && prev.starBonusStars < 5 && nextStarProgress >= 5;

    // Update Clan War League progress if this was a war attack
    let nextWar = prev.warLeague;
    let warEndedInfo: { playerStars: number; rivalStars: number; medals: number } | null = null;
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
      const attacksLeft = Math.max(0, prev.warLeague.attacksLeft - 1);
      // Simulate rival clan counter-attack stars smoothly (0..3 per round, balanced)
      const rivalGain = Math.floor(Math.random() * 2) + (Math.random() > 0.35 ? 1 : 0);
      const rivalStars = Math.min(9, prev.warLeague.rivalStars + rivalGain);

      if (attacksLeft === 0) {
        const league = getLeagueForTrophies(prev.trophies);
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
          lastOutcome: rewards.outcome,
          history: [historyEntry, ...prev.warLeague.history].slice(0, 8),
        };
        warEndedInfo = { playerStars, rivalStars, medals: rewards.medals };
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

    const nextState: GameState = {
      ...prev,
      gold: Math.min(maxGold, prev.gold + summary.goldEarned),
      elixir: Math.min(maxElixir, prev.elixir + summary.elixirEarned),
      gems: summary.isDefense && summary.victory ? prev.gems + 10 : prev.gems,
      trophies: Math.max(0, prev.trophies + summary.trophiesDelta),
      army: summary.isDefense ? prev.army : remainingArmy,
      spells: summary.isDefense ? prev.spells : remainingSpells,
      starBonusStars: nextStarProgress,
      warLeague: nextWar,
      wins: prev.wins + (!summary.isDefense && summary.victory ? 1 : 0),
      totalRaids: prev.totalRaids + (summary.isDefense ? 0 : 1),
      dailyQuests: {
        ...prev.dailyQuests,
        raidsWon: prev.dailyQuests.raidsWon + (!summary.isDefense && summary.victory ? 1 : 0),
        spellsCast: prev.dailyQuests.spellsCast + summary.spellsUsed,
      },
      stats: {
        ...prev.stats,
        totalStarsEarned: prev.stats.totalStarsEarned + (summary.isDefense ? 0 : summary.stars),
        spellsCast: prev.stats.spellsCast + summary.spellsUsed,
        defensesWon: prev.stats.defensesWon + (summary.isDefense && summary.victory ? 1 : 0),
        totalDefenses: prev.stats.totalDefenses + (summary.isDefense ? 1 : 0),
      },
    };
    stateRef.current = nextState;
    setState(nextState);

    if (starChestReady) {
      onPushNotification('Ulduz Sandığı hazırdır!', 'Tapşırıqlar bölməsindən böyük mükafatı aç.', 'quests');
    }
    if (warEndedInfo) {
      onPushNotification(
        'Klan müharibəsi bitdi!',
        `Nəticə: ${warEndedInfo.playerStars} — ${warEndedInfo.rivalStars} · +${warEndedInfo.medals} medal hazırdır.`,
        'village'
      );
    }

    const wasWar = Boolean(summary.isWarAttack);
    setActiveWarTarget(null);
    setMode('village');
    if (wasWar) {
      setWarOpen(true);
    }
    if (summary.isDefense) {
      onNotify(summary.victory ? 'Müdafiə uğurlu! +10 bonus daş!' : 'Müdafiəni gücləndirməyə çalış.');
    } else if (summary.victory) {
      onNotify(`Qələbə! +${formatNumber(summary.goldEarned)} qızıl, +${formatNumber(summary.elixirEarned)} eliksir`);
    } else {
      onNotify(`Hücum bitdi · ${summary.destructionPct}% dağıntı`);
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
    const { rivalClan, enemySlots, league } = generateWarMatch(
      thLevel,
      prev.trophies,
      prev.warLeague.rivalClan?.id
    );
    const nextState: GameState = {
      ...prev,
      warLeague: {
        ...prev.warLeague,
        status: 'active',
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
        lastOutcome: null,
      },
    };
    stateRef.current = nextState;
    setState(nextState);
    sound.playOpenApp();
    onPushNotification('Rəqib klan tapıldı!', `${rivalClan.name} (${league.name}) qarşına çıxır.`, 'village');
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
    const war = state.warLeague;
    if (war.status !== 'completed' || war.rewardsClaimed) return;
    sound.playVictory();
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      return {
        ...prev,
        gold: Math.min(maxGold, prev.gold + prev.warLeague.pendingBonusGold),
        elixir: Math.min(maxElixir, prev.elixir + prev.warLeague.pendingBonusElixir),
        warMedals: prev.warMedals + prev.warLeague.pendingMedals,
        warLeague: {
          ...prev.warLeague,
          rewardsClaimed: true,
          seasonNumber: prev.warLeague.seasonNumber + 1,
        },
      };
    });
    onNotify(`+${war.pendingMedals} müharibə medalı və bonus qənimət alındı!`);
  };

  const handleBuyMedalItem = (item: MedalShopItem) => {
    if (state.warMedals < item.cost) {
      sound.playError();
      onNotify('Kifayət qədər müharibə medalı yoxdur.');
      return;
    }
    sound.playGem();
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      let nextGold = prev.gold;
      let nextElixir = prev.elixir;
      let nextGems = prev.gems;
      let nextSpells = prev.spells;
      let nextKing = prev.kingLevel;
      let nextBuildings = prev.buildings;

      if (item.id === 'gold_bag') nextGold = Math.min(maxGold, prev.gold + 3500);
      if (item.id === 'elixir_jar') nextElixir = Math.min(maxElixir, prev.elixir + 3200);
      if (item.id === 'gem_chest') nextGems += 35;
      if (item.id === 'spell_pack') {
        nextSpells = {
          heal: prev.spells.heal + 1,
          rage: prev.spells.rage + 1,
          lightning: prev.spells.lightning + 1,
        };
      }
      if (item.id === 'king_hammer') nextKing = Math.min(8, prev.kingLevel + 1);
      if (item.id === 'builder_hammer') {
        nextBuildings = prev.buildings.map((b) =>
          b.buildEndsAt
            ? { ...b, buildEndsAt: null, level: b.isNewBuild ? b.level : b.level + 1, isNewBuild: false }
            : b
        );
      }

      return {
        ...prev,
        warMedals: prev.warMedals - item.cost,
        gold: nextGold,
        elixir: nextElixir,
        gems: nextGems,
        spells: nextSpells,
        kingLevel: nextKing,
        buildings: nextBuildings,
      };
    });
    onNotify(`${item.name} alındı!`);
  };

  if (mode === 'raid' || mode === 'defense') {
    return (
      <RaidView
        availableArmy={state.army}
        troopLevels={state.troopLevels}
        kingLevel={state.kingLevel}
        availableSpells={state.spells}
        playerBuildings={mode === 'defense' ? state.buildings : undefined}
        isDefenseMode={mode === 'defense'}
        warTarget={
          mode === 'raid' && activeWarTarget
            ? { slotId: activeWarTarget.id, base: activeWarTarget.base }
            : null
        }
        isNight={isNight}
        onCompleteRaid={handleCompleteRaid}
        onExitWithoutAttack={() => {
          sound.playTap();
          const wasWar = Boolean(activeWarTarget);
          setActiveWarTarget(null);
          setMode('village');
          if (wasWar) setWarOpen(true);
        }}
      />
    );
  }

  const warAlert =
    (state.warLeague.status === 'completed' && !state.warLeague.rewardsClaimed) ||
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
        onCancelMode={() => {
          sound.playTap();
          setPlacingType(null);
          setMovingBuildingId(null);
        }}
        onPlaceAt={handlePlaceAt}
        onMoveAt={handleMoveAt}
        onStartMove={(id) => {
          sound.playTap();
          setPlacingType(null);
          setMovingBuildingId(id);
        }}
        onCollectBuilding={handleCollectBuilding}
        onCollectAll={handleCollectAll}
        onUpgradeBuilding={handleUpgradeBuilding}
        onFinishBuildWithGems={handleFinishBuildWithGems}
        onDemolishBuilding={handleDemolishBuilding}
        onClearObstacle={handleClearObstacle}
        onOpenBuildShop={() => {
          sound.playTap();
          setBuildShopOpen(true);
        }}
        onOpenTrainDrawer={() => {
          sound.playTap();
          setTrainOpen(true);
        }}
        onOpenQuests={() => {
          sound.playTap();
          setQuestsOpen(true);
        }}
        questAlertCount={questAlertCount}
        onOpenWarLeague={() => {
          sound.playTap();
          setWarOpen(true);
        }}
        warAlert={warAlert}
        onOpenRaid={() => {
          sound.playTap();
          setSelectedBuildingId(null);
          setSelectedObstacleId(null);
          setPlacingType(null);
          setMovingBuildingId(null);
          setActiveWarTarget(null);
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
          kingLevel={state.kingLevel}
          spells={state.spells}
          trainingQueue={state.trainingQueue}
          gold={state.gold}
          elixir={state.elixir}
          gems={state.gems}
          nowMs={nowMs}
          onTrainTroop={handleTrainTroop}
          onCancelQueued={handleCancelQueued}
          onFinishQueueWithGems={handleFinishQueueWithGems}
          onCraftSpell={handleCraftSpell}
          onUpgradeTroop={handleUpgradeTroop}
          onUpgradeKing={handleUpgradeKing}
          onClose={() => setTrainOpen(false)}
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

      {warOpen && (
        <ClanWarModal
          state={state}
          onStartMatchmaking={handleStartMatchmaking}
          onFinishMatchmaking={handleFinishMatchmaking}
          onAttackSlot={handleAttackWarSlot}
          onClaimWarRewards={handleClaimWarRewards}
          onBuyMedalItem={handleBuyMedalItem}
          onClose={() => setWarOpen(false)}
        />
      )}
    </div>
  );
}
