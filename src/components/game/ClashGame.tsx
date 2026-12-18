import { useEffect, useState } from 'react';
import {
  BUILDING_DEFS,
  canPlaceBuildingAt,
  formatNumber,
  getArmyCapacity,
  getArmyUsed,
  getBuilderCapacity,
  getBuildingBuildTime,
  getBuildingUpgradeCost,
  getCollectorCapacity,
  getCollectorRatePerMinute,
  getGemCostForSeconds,
  getResourceCapacities,
  getTrainingSpeedMultiplier,
  GRID_COLS,
  GRID_ROWS,
  TROOP_DEFS,
} from '../../game/config';
import { sound } from '../../game/sound';
import type {
  ArmyCounts,
  BuildingType,
  FloatingText,
  GameState,
  RaidSummary,
  TroopType,
} from '../../game/types';
import { BuildDrawer } from './BuildDrawer';
import { RaidView } from './RaidView';
import { TrainDrawer } from './TrainDrawer';
import { VillageView } from './VillageView';

interface ClashGameProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  mode: 'village' | 'raid';
  setMode: (mode: 'village' | 'raid') => void;
  backSignal: number;
  onNotify: (msg: string) => void;
}

export function ClashGame({ state, setState, mode, setMode, backSignal, onNotify }: ClashGameProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [placingType, setPlacingType] = useState<BuildingType | null>(null);
  const [movingBuildingId, setMovingBuildingId] = useState<string | null>(null);
  const [buildShopOpen, setBuildShopOpen] = useState(false);
  const [trainOpen, setTrainOpen] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  // Respond to Android hardware Back button inside game
  useEffect(() => {
    if (backSignal === 0) return;
    if (buildShopOpen) {
      setBuildShopOpen(false);
    } else if (trainOpen) {
      setTrainOpen(false);
    } else if (placingType || movingBuildingId) {
      setPlacingType(null);
      setMovingBuildingId(null);
    } else if (selectedBuildingId) {
      setSelectedBuildingId(null);
    } else if (mode === 'raid') {
      setMode('village');
    }
  }, [backSignal]);

  const spawnFloatAtBuilding = (x: number, y: number, w: number, h: number, text: string, color: string) => {
    const ft: FloatingText = {
      id: `ft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: ((x + w / 2) / GRID_COLS) * 100,
      y: ((y + 0.1) / GRID_ROWS) * 100,
      text,
      color,
      createdAt: Date.now(),
    };
    setFloatingTexts((prev) => [...prev.slice(-18), ft]);
  };

  // Continuous village simulation loop: passive resource collectors, build timers, troop training queue
  useEffect(() => {
    let lastTick = Date.now();
    const id = window.setInterval(() => {
      const current = Date.now();
      const dtSec = Math.max(0.05, Math.min(5, (current - lastTick) / 1000));
      lastTick = current;
      setNowMs(current);

      let upgradeDoneCount = 0;
      let trainedDoneCount = 0;

      setState((prev) => {
        let changed = false;

        const nextBuildings = prev.buildings.map((b) => {
          let nextB = b;

          // Build/Upgrade completion
          if (b.buildEndsAt !== null && b.buildEndsAt <= current) {
            changed = true;
            upgradeDoneCount += 1;
            nextB = {
              ...nextB,
              buildEndsAt: null,
              level: b.isNewBuild ? b.level : b.level + 1,
              isNewBuild: false,
            };
          }

          // Passive collector accumulation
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

        // Training queue completion
        let nextArmy = prev.army;
        let nextQueue = prev.trainingQueue;
        if (prev.trainingQueue.length > 0) {
          const completed = prev.trainingQueue.filter((item) => item.endsAt <= current);
          if (completed.length > 0) {
            changed = true;
            trainedDoneCount = completed.length;
            nextArmy = { ...prev.army };
            for (const c of completed) {
              nextArmy[c.type] = (nextArmy[c.type] || 0) + 1;
            }
            nextQueue = prev.trainingQueue.filter((item) => item.endsAt > current);
          }
        }

        if (!changed) return prev;
        return {
          ...prev,
          buildings: nextBuildings,
          army: nextArmy,
          trainingQueue: nextQueue,
        };
      });

      if (upgradeDoneCount > 0) {
        sound.playUpgradeComplete();
        onNotify('İnşaat tamamlandı!');
      } else if (trainedDoneCount > 0) {
        sound.playTrain();
      }

      setFloatingTexts((prev) => prev.filter((f) => current - f.createdAt < 950));
    }, 500);

    return () => window.clearInterval(id);
  }, [setState, onNotify]);

  const buildersBusy = state.buildings.filter((b) => b.buildEndsAt !== null).length;
  const buildersTotal = getBuilderCapacity(state.buildings);

  const handleCollectBuilding = (id: string) => {
    setState((prev) => {
      const target = prev.buildings.find((b) => b.id === id);
      if (!target || target.storedResource < 1) return prev;
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      const amount = Math.floor(target.storedResource);
      const def = BUILDING_DEFS[target.type];

      if (target.type === 'gold_mine') {
        const room = Math.max(0, maxGold - prev.gold);
        const gained = Math.min(room, amount);
        if (gained <= 0) {
          sound.playError();
          onNotify('Qızıl anbarı doludur!');
          return prev;
        }
        sound.playCoin();
        spawnFloatAtBuilding(target.x, target.y, def.width, def.height, `+${formatNumber(gained)}`, '#fde047');
        return {
          ...prev,
          gold: prev.gold + gained,
          buildings: prev.buildings.map((b) =>
            b.id === id ? { ...b, storedResource: b.storedResource - gained } : b
          ),
        };
      }

      if (target.type === 'elixir_collector') {
        const room = Math.max(0, maxElixir - prev.elixir);
        const gained = Math.min(room, amount);
        if (gained <= 0) {
          sound.playError();
          onNotify('Eliksir anbarı doludur!');
          return prev;
        }
        sound.playElixir();
        spawnFloatAtBuilding(target.x, target.y, def.width, def.height, `+${formatNumber(gained)}`, '#f0abfc');
        return {
          ...prev,
          elixir: prev.elixir + gained,
          buildings: prev.buildings.map((b) =>
            b.id === id ? { ...b, storedResource: b.storedResource - gained } : b
          ),
        };
      }

      return prev;
    });
  };

  const handleCollectAll = () => {
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      let nextGold = prev.gold;
      let nextElixir = prev.elixir;
      let goldGained = 0;
      let elixirGained = 0;

      const nextBuildings = prev.buildings.map((b) => {
        if (b.type === 'gold_mine' && b.storedResource >= 1) {
          const amt = Math.floor(b.storedResource);
          const room = Math.max(0, maxGold - nextGold);
          const take = Math.min(room, amt);
          if (take > 0) {
            nextGold += take;
            goldGained += take;
            spawnFloatAtBuilding(b.x, b.y, 1, 1, `+${formatNumber(take)}`, '#fde047');
            return { ...b, storedResource: b.storedResource - take };
          }
        }
        if (b.type === 'elixir_collector' && b.storedResource >= 1) {
          const amt = Math.floor(b.storedResource);
          const room = Math.max(0, maxElixir - nextElixir);
          const take = Math.min(room, amt);
          if (take > 0) {
            nextElixir += take;
            elixirGained += take;
            spawnFloatAtBuilding(b.x, b.y, 1, 1, `+${formatNumber(take)}`, '#f0abfc');
            return { ...b, storedResource: b.storedResource - take };
          }
        }
        return b;
      });

      if (goldGained === 0 && elixirGained === 0) {
        sound.playError();
        onNotify('Anbarlar doludur və ya yığılacaq resurs yoxdur.');
        return prev;
      }

      if (goldGained >= elixirGained) sound.playCoin();
      else sound.playElixir();

      const parts: string[] = [];
      if (goldGained > 0) parts.push(`+${formatNumber(goldGained)} qızıl`);
      if (elixirGained > 0) parts.push(`+${formatNumber(elixirGained)} eliksir`);
      onNotify(`Yığıldı: ${parts.join(', ')}`);

      return {
        ...prev,
        gold: nextGold,
        elixir: nextElixir,
        buildings: nextBuildings,
      };
    });
  };

  const handleStartPlace = (type: BuildingType) => {
    sound.playTap();
    setBuildShopOpen(false);
    setSelectedBuildingId(null);
    setMovingBuildingId(null);
    setPlacingType(type);
  };

  const handlePlaceAt = (x: number, y: number) => {
    if (!placingType) return;
    const def = BUILDING_DEFS[placingType];
    if (!canPlaceBuildingAt(state.buildings, placingType, x, y)) {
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
    spawnFloatAtBuilding(x, y, def.width, def.height, `${def.name}`, '#a7f3d0');

    setState((prev) => ({
      ...prev,
      gold: def.costResource === 'gold' ? prev.gold - cost : prev.gold,
      elixir: def.costResource === 'elixir' ? prev.elixir - cost : prev.elixir,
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
    if (!canPlaceBuildingAt(state.buildings, b.type, x, y, id)) {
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
    spawnFloatAtBuilding(b.x, b.y, def.width, def.height, `Sv. ${b.level + 1}...`, '#fde047');

    setState((prev) => ({
      ...prev,
      gold: def.costResource === 'gold' ? prev.gold - cost : prev.gold,
      elixir: def.costResource === 'elixir' ? prev.elixir - cost : prev.elixir,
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
    const remSec = Math.max(0, (b.buildEndsAt - Date.now()) / 1000);
    const gemCost = getGemCostForSeconds(remSec);
    if (state.gems < gemCost) {
      sound.playError();
      onNotify('Daşın çatmır!');
      return;
    }
    const def = BUILDING_DEFS[b.type];
    sound.playUpgradeComplete();
    spawnFloatAtBuilding(b.x, b.y, def.width, def.height, 'Hazırdır!', '#6ee7b7');
    setState((prev) => ({
      ...prev,
      gems: prev.gems - gemCost,
      buildings: prev.buildings.map((item) =>
        item.id === id
          ? {
              ...item,
              buildEndsAt: null,
              level: item.isNewBuild ? item.level : item.level + 1,
              isNewBuild: false,
            }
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

  const handleTrainTroop = (type: TroopType, count = 1) => {
    setState((prev) => {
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
        return prev;
      }

      sound.playTrain();
      return {
        ...prev,
        elixir,
        trainingQueue: newItems,
      };
    });
  };

  const handleCancelQueued = (itemId: string) => {
    setState((prev) => {
      const target = prev.trainingQueue.find((i) => i.id === itemId);
      if (!target) return prev;
      const { maxElixir } = getResourceCapacities(prev.buildings);
      const refund = TROOP_DEFS[target.type].elixirCost;
      const speedMult = getTrainingSpeedMultiplier(prev.buildings);

      // Re-pack remaining timestamps smoothly
      const filtered = prev.trainingQueue.filter((i) => i.id !== itemId);
      let cursor = Date.now();
      const repacked = filtered.map((item) => {
        const durMs = Math.max(1000, (TROOP_DEFS[item.type].trainTime / speedMult) * 1000);
        const remStart = Math.max(cursor, item.startedAt <= Date.now() ? Date.now() : cursor);
        const remDur = item.startedAt <= Date.now() ? Math.max(200, item.endsAt - Date.now()) : durMs;
        cursor = remStart + remDur;
        return { ...item, startedAt: remStart, endsAt: cursor };
      });

      sound.playTap();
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
        trainingQueue: [],
      };
    });
    onNotify('Bütün əsgərlər hazırdır!');
  };

  const handleCompleteRaid = (summary: RaidSummary, remainingArmy: ArmyCounts) => {
    setState((prev) => {
      const { maxGold, maxElixir } = getResourceCapacities(prev.buildings);
      return {
        ...prev,
        gold: Math.min(maxGold, prev.gold + summary.goldEarned),
        elixir: Math.min(maxElixir, prev.elixir + summary.elixirEarned),
        trophies: Math.max(0, prev.trophies + summary.trophiesDelta),
        army: remainingArmy,
        wins: prev.wins + (summary.victory ? 1 : 0),
        totalRaids: prev.totalRaids + 1,
      };
    });
    setMode('village');
    if (summary.victory) {
      onNotify(`Qələbə! +${formatNumber(summary.goldEarned)} qızıl, +${formatNumber(summary.elixirEarned)} eliksir`);
    } else {
      onNotify(`Hücum bitdi · ${summary.destructionPct}% dağıntı`);
    }
  };

  if (mode === 'raid') {
    return (
      <RaidView
        availableArmy={state.army}
        onCompleteRaid={handleCompleteRaid}
        onExitWithoutAttack={() => {
          sound.playTap();
          setMode('village');
        }}
      />
    );
  }

  return (
    <div className="relative h-full w-full">
      <VillageView
        state={state}
        nowMs={nowMs}
        selectedBuildingId={selectedBuildingId}
        onSelectBuilding={setSelectedBuildingId}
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
        onOpenBuildShop={() => {
          sound.playTap();
          setBuildShopOpen(true);
        }}
        onOpenTrainDrawer={() => {
          sound.playTap();
          setTrainOpen(true);
        }}
        onOpenRaid={() => {
          sound.playTap();
          setSelectedBuildingId(null);
          setPlacingType(null);
          setMovingBuildingId(null);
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
          onStartPlace={handleStartPlace}
          onClose={() => setBuildShopOpen(false)}
        />
      )}

      {trainOpen && (
        <TrainDrawer
          buildings={state.buildings}
          army={state.army}
          trainingQueue={state.trainingQueue}
          elixir={state.elixir}
          gems={state.gems}
          nowMs={nowMs}
          onTrainTroop={handleTrainTroop}
          onCancelQueued={handleCancelQueued}
          onFinishQueueWithGems={handleFinishQueueWithGems}
          onClose={() => setTrainOpen(false)}
        />
      )}
    </div>
  );
}
