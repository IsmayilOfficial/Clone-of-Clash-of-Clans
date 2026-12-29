import { useCallback, useEffect, useRef, useState } from 'react';
import { AndroidShell } from './components/android/AndroidShell';
import { ClanSocialApp } from './components/android/ClanSocialApp';
import type { LockScreenTimerItem } from './components/android/LockScreen';
import { PhotoGalleryApp } from './components/android/PhotoGalleryApp';
import { ProfileLeagueApp } from './components/android/ProfileLeagueApp';
import { StrategyWikiApp } from './components/android/StrategyWikiApp';
import { BuilderBaseView } from './components/game/BuilderBaseView';
import { ClashGame } from './components/game/ClashGame';
import { ReplayModal } from './components/game/ReplayModal';
import { generateClanReply } from './game/campaign';
import { getUnclaimedLeagueRewardCount, TROPHY_LEAGUES } from './game/clanGames';
import {
  BUILDING_DEFS,
  createInitialSiegeLevels,
  formatNumber,
  generateAllianceDonation,
  getActiveSuperTroopTypes,
  getArmyCapacity,
  getArmyUsed,
  getBuilderCapacity,
  getBuildingBuildTime,
  getClanCastleCapacity,
  getClanCastleHousingUsed,
  getClanCastleLevel,
  getCollectorCapacity,
  getCollectorRatePerMinute,
  getGemCostForSeconds,
  getResourceCapacities,
  getTotalArmyCount,
  getTownHallLevel,
  MAX_MAGIC_ITEM_STACK,
  MAGIC_ITEM_DEFS,
  RESOURCE_POTION_MULTIPLIER,
  SIEGE_DEFS,
  SPELL_DEFS,
  SUPER_TROOP_DEFS,
  TROOP_DEFS,
} from './game/config';
import { sound } from './game/sound';
import {
  clearGameState,
  DEFAULT_HOME_WIDGET_SETTINGS,
  exportSaveJson,
  importSaveJson,
  loadAndroidPrefs,
  loadGameState,
  saveAndroidPrefs,
  saveGameState,
} from './game/storage';
import type {
  ActivityKind,
  AndroidNotification,
  AndroidScreen,
  BattlePhotoCard,
  BattleReplay,
  ClanChatMessage,
  ClanReactionType,
  GameState,
  NotificationTone,
  SiegeMachineType,
  SpellType,
  TroopType,
} from './game/types';

export default function App() {
  const [initial] = useState(() => loadGameState());
  const [prefs, setPrefs] = useState(() => {
    const loaded = loadAndroidPrefs();
    sound.setMuted(loaded.muted);
    sound.setMusicEnabled(loaded.musicEnabled);
    sound.setNotificationTone(loaded.notificationTone);
    return loaded;
  });

  const [gameState, setGameState] = useState<GameState>(initial.state);
  const [screen, setScreen] = useState<AndroidScreen>('home');
  const [gameRunning, setGameRunning] = useState(false);
  const [builderBaseRunning, setBuilderBaseRunning] = useState(false);
  const [clanRunning, setClanRunning] = useState(false);
  const [galleryRunning, setGalleryRunning] = useState(false);
  const [wikiRunning, setWikiRunning] = useState(false);
  const [profileRunning, setProfileRunning] = useState(false);
  const [gameMode, setGameMode] = useState<'village' | 'raid' | 'defense'>('village');
  const [backSignal, setBackSignal] = useState(0);
  const [openDrawerSignal, setOpenDrawerSignal] = useState<'quests' | 'army' | 'lab' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [notification, setNotification] = useState<AndroidNotification | null>(null);
  const [clanReplay, setClanReplay] = useState<BattleReplay | null>(null);
  const [watchingGalleryReplay, setWatchingGalleryReplay] = useState<BattleReplay | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const notifTimerRef = useRef<number | null>(null);
  const clanReplyTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const clearDrawerSignal = useCallback(() => {
    setOpenDrawerSignal(null);
  }, []);

  const logActivity = useCallback((kind: ActivityKind, title: string, detail: string) => {
    setGameState((prev) => ({
      ...prev,
      activityLog: [
        {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind,
          title,
          detail,
          createdAt: Date.now(),
        },
        ...(prev.activityLog || []),
      ].slice(0, 30),
    }));
  }, []);

  const pushNotification = useCallback(
    (title: string, body: string, action?: 'village' | 'quests' | 'army' | 'builder_base') => {
      sound.playNotification();
      const item: AndroidNotification = {
        id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        body,
        action,
        createdAt: Date.now(),
      };
      setNotification(item);
      setPrefs((p) => ({
        ...p,
        notificationHistory: [{ ...item, read: false }, ...p.notificationHistory].slice(0, 30),
      }));
      logActivity(action === 'army' ? 'army' : action === 'quests' ? 'magic' : 'build', title, body);
      if (notifTimerRef.current) window.clearTimeout(notifTimerRef.current);
      notifTimerRef.current = window.setTimeout(() => setNotification(null), 4500);
    },
    [logActivity]
  );

  // Determine day/night mode
  const currentHour = new Date().getHours();
  const isNight =
    prefs.lightingMode === 'night' ||
    (prefs.lightingMode === 'auto' && (currentHour >= 20 || currentHour < 6));

  // Offline collector catch-up greeting
  useEffect(() => {
    if (initial.offlineCollectedMinutes > 0) {
      pushNotification(
        'Xoş gəldin!',
        `${initial.offlineCollectedMinutes} dəq ərzində mədənlərin resurs topladı.`,
        'village'
      );
    }
  }, [initial.offlineCollectedMinutes, pushNotification]);

  // Automatic localStorage persistence
  useEffect(() => {
    const id = window.setTimeout(() => {
      saveGameState(gameState);
    }, 350);
    return () => window.clearTimeout(id);
  }, [gameState]);

  // Sync audio, music & alert tone prefs
  useEffect(() => {
    sound.setMuted(prefs.muted);
    sound.setMusicEnabled(prefs.musicEnabled);
    sound.setNotificationTone(prefs.notificationTone);
    saveAndroidPrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    const handleUnload = () => saveGameState(gameState);
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [gameState]);

  // Keep collectors, active builders, training queue, and research ticking live while on Android Home
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  useEffect(() => {
    if (gameRunning) return;
    let lastTick = Date.now();
    const id = window.setInterval(() => {
      const current = Date.now();
      const dtSec = Math.max(0.1, Math.min(5, (current - lastTick) / 1000));
      lastTick = current;

      const snap = gameStateRef.current;
      const finishedBuild = snap.buildings.find((b) => b.buildEndsAt !== null && b.buildEndsAt <= current);
      const finishedResearch =
        snap.activeResearch && snap.activeResearch.endsAt <= current ? snap.activeResearch : null;

      setGameState((prev) => {
        let changed = false;
        let completedBuilds = 0;

        const nextBuildings = prev.buildings.map((b) => {
          let nextB = b;
          if (b.buildEndsAt !== null && b.buildEndsAt <= current) {
            changed = true;
            completedBuilds += 1;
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
              prev.magicBoosts?.resourceBoostEndsAt && prev.magicBoosts.resourceBoostEndsAt > current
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

        let nextDaily = prev.dailyQuests;
        let nextArmy = prev.army;
        let nextQueue = prev.trainingQueue;

        if (prev.trainingQueue.length > 0) {
          const doneItems = prev.trainingQueue.filter((item) => item.endsAt <= current);
          if (doneItems.length > 0) {
            changed = true;
            nextArmy = { ...prev.army };
            for (const item of doneItems) {
              nextArmy[item.type] = (nextArmy[item.type] || 0) + 1;
            }
            nextQueue = prev.trainingQueue.filter((item) => item.endsAt > current);
            nextDaily = {
              ...nextDaily,
              troopsTrained: nextDaily.troopsTrained + doneItems.length,
            };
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

        if (!changed) return prev;
        return {
          ...prev,
          buildings: nextBuildings,
          army: nextArmy,
          trainingQueue: nextQueue,
          troopLevels: nextTroopLevels,
          spellLevels: nextSpellLevels,
          siegeLevels: nextSiegeLevels,
          activeResearch: nextActiveResearch,
          dailyQuests: nextDaily,
          stats:
            completedBuilds > 0
              ? { ...prev.stats, totalUpgrades: prev.stats.totalUpgrades + completedBuilds }
              : prev.stats,
        };
      });

      if (finishedBuild) {
        pushNotification(
          'Tikinti tamamlandı!',
          `${BUILDING_DEFS[finishedBuild.type].name} hazır oldu.`,
          'village'
        );
      }
      if (finishedResearch) {
        const resName =
          finishedResearch.kind === 'troop'
            ? TROOP_DEFS[finishedResearch.type as TroopType]?.name ?? 'Əsgər'
            : finishedResearch.kind === 'siege'
            ? SIEGE_DEFS[finishedResearch.type as SiegeMachineType]?.name ?? 'Mühasirə'
            : SPELL_DEFS[finishedResearch.type as SpellType]?.name ?? 'İksir';
        pushNotification('Tədqiqat bitdi!', `${resName} yeni səviyyəyə yüksəldi.`, 'village');
      }
    }, 1000);

    return () => window.clearInterval(id);
  }, [gameRunning, pushNotification]);

  const handleLaunchGame = () => {
    sound.playOpenApp();
    setGameRunning(true);
    setScreen('game');
  };

  const handleLaunchAction = (action: 'village' | 'army' | 'lab' | 'raid') => {
    sound.playOpenApp();
    setGameRunning(true);
    setScreen('game');
    if (action === 'raid') {
      setGameMode('raid');
      setOpenDrawerSignal(null);
    } else {
      setGameMode('village');
      setOpenDrawerSignal(action === 'army' || action === 'lab' ? action : null);
    }
  };

  const handleLaunchClan = () => {
    sound.playOpenApp();
    setClanRunning(true);
    setScreen('clan');
  };

  const handleLaunchBuilderBase = () => {
    sound.playOpenApp();
    setBuilderBaseRunning(true);
    setScreen('builder_base');
  };

  const handleSendClanMessage = useCallback(
    (text: string, kind: ClanChatMessage['kind'], replay?: BattleReplay) => {
      sound.playTap();
      const myMsg: ClanChatMessage = {
        id: `chat-me-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'Sən',
        role: 'sən',
        isMe: true,
        text,
        kind,
        replayId: replay?.id,
        replaySummary: replay
          ? { title: replay.title, stars: replay.stars, destructionPct: replay.destructionPct }
          : undefined,
        createdAt: Date.now(),
      };
      setGameState((prev) => ({
        ...prev,
        clanChat: [...(prev.clanChat || []), myMsg].slice(-60),
      }));
      logActivity('clan', kind === 'replay' ? 'Təkrar paylaşıldı' : 'Klan mesajı', text);

      if (clanReplyTimerRef.current) window.clearTimeout(clanReplyTimerRef.current);
      clanReplyTimerRef.current = window.setTimeout(() => {
        const reply = generateClanReply(text, kind);
        setGameState((prev) => ({
          ...prev,
          clanChat: [...(prev.clanChat || []), reply].slice(-60),
        }));
        sound.playNotification();
      }, 1100);
    },
    [logActivity]
  );

  const handleReactToClanMessage = useCallback((messageId: string, reaction: ClanReactionType) => {
    sound.playTap();
    setGameState((prev) => ({
      ...prev,
      clanChat: (prev.clanChat || []).map((msg) => {
        if (msg.id !== messageId) return msg;
        const current = msg.reactions?.[reaction] ?? 0;
        return {
          ...msg,
          reactions: {
            ...msg.reactions,
            [reaction]: current + 1,
          },
        };
      }),
    }));
  }, []);

  const handleShareReplayToClan = useCallback(
    (replay: BattleReplay) => {
      handleSendClanMessage(
        `${replay.title} döyüşünün təkrarı (${replay.stars} ulduz, ${replay.destructionPct}%).`,
        'replay',
        replay
      );
      notify('Təkrar klan söhbətində paylaşıldı!');
    },
    [handleSendClanMessage, notify]
  );

  const handleSharePhotoToClan = useCallback(
    (card: BattlePhotoCard) => {
      sound.playTap();
      const myMsg: ClanChatMessage = {
        id: `chat-photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'Sən',
        role: 'sən',
        isMe: true,
        text: `${card.title} - ${card.stars} ulduz, ${card.destructionPct}% dağıntı skrinşotu.`,
        kind: 'screenshot',
        photoCardId: card.id,
        photoCard: card,
        replayId: card.replaySnapshot?.id,
        replaySummary: card.replaySnapshot
          ? {
              title: card.replaySnapshot.title,
              stars: card.replaySnapshot.stars,
              destructionPct: card.replaySnapshot.destructionPct,
            }
          : {
              title: card.title,
              stars: card.stars,
              destructionPct: card.destructionPct,
            },
        createdAt: Date.now(),
      };
      setGameState((prev) => ({
        ...prev,
        clanChat: [...(prev.clanChat || []), myMsg].slice(-60),
      }));
      logActivity('clan', 'Döyüş skrinşotu paylaşıldı', card.title);
      notify('Skrinşot klan söhbətində paylaşıldı!');

      if (clanReplyTimerRef.current) window.clearTimeout(clanReplyTimerRef.current);
      clanReplyTimerRef.current = window.setTimeout(() => {
        const reply = generateClanReply(card.title, 'screenshot');
        setGameState((prev) => ({
          ...prev,
          clanChat: [...(prev.clanChat || []), reply].slice(-60),
        }));
        sound.playNotification();
      }, 1200);
    },
    [logActivity, notify]
  );

  const handleClanRequestReinforcements = useCallback(() => {
    window.setTimeout(() => {
      setGameState((prev) => {
        const cap = getClanCastleCapacity(prev.buildings);
        const castleLv = getClanCastleLevel(prev.buildings);
        const troops = generateAllianceDonation(cap, castleLv);
        return {
          ...prev,
          clanCastleReinforcements: {
            troops,
            count: getClanCastleHousingUsed(troops),
            maxCount: cap,
          },
        };
      });
      pushNotification('Klan dəstəyi gəldi!', 'İttifaq üzvləri Klan Qəsrinə əsgər göndərdi.', 'village');
    }, 1500);
  }, [pushNotification]);

  const handleCloseGame = () => {
    sound.playTap();
    setGameRunning(false);
    setGameMode('village');
    setScreen((prev) => (prev === 'recents' ? 'recents' : 'home'));
  };

  const handleCloseBuilderBase = () => {
    sound.playTap();
    setBuilderBaseRunning(false);
    setScreen((prev) => (prev === 'recents' ? 'recents' : 'home'));
  };

  const handleCloseClan = () => {
    sound.playTap();
    setClanRunning(false);
    setScreen((prev) => (prev === 'recents' ? 'recents' : 'home'));
  };

  const handleLaunchGallery = () => {
    sound.playOpenApp();
    setGalleryRunning(true);
    setScreen('gallery');
  };

  const handleCloseGallery = () => {
    sound.playTap();
    setGalleryRunning(false);
    setScreen((prev) => (prev === 'recents' ? 'recents' : 'home'));
  };

  const handleLaunchWiki = () => {
    sound.playOpenApp();
    setWikiRunning(true);
    setScreen('wiki');
  };

  const handleCloseWiki = () => {
    sound.playTap();
    setWikiRunning(false);
    setScreen((prev) => (prev === 'recents' ? 'recents' : 'home'));
  };

  const handleLaunchProfile = () => {
    sound.playOpenApp();
    setProfileRunning(true);
    setScreen('profile');
  };

  const handleCloseProfile = () => {
    sound.playTap();
    setProfileRunning(false);
    setScreen((prev) => (prev === 'recents' ? 'recents' : 'home'));
  };

  const handleUpdateChiefName = useCallback(
    (name: string) => {
      sound.playTap();
      setGameState((prev) => ({ ...prev, chiefName: name }));
      notify('Başçı adı yeniləndi!');
      logActivity('system', 'Başçı adı dəyişdirildi', name);
    },
    [logActivity, notify]
  );

  const handleClaimLeagueReward = useCallback(
    (leagueId: string) => {
      const prev = gameStateRef.current;
      const league = TROPHY_LEAGUES.find((l) => l.id === leagueId);
      if (!league || prev.trophies < league.minTrophies) return;
      if ((prev.claimedLeagueRewards ?? []).includes(leagueId)) return;

      sound.playVictory();
      setGameState((curr) => {
        const curClaimed = curr.claimedLeagueRewards ?? [];
        if (curClaimed.includes(leagueId)) return curr;

        const next: GameState = {
          ...curr,
          claimedLeagueRewards: [...curClaimed, leagueId],
        };

        if (league.rewardKind === 'gems') {
          next.gems = curr.gems + (league.rewardAmount ?? 0);
        } else if (league.rewardKind === 'ore') {
          next.heroOre = (curr.heroOre ?? 0) + (league.rewardAmount ?? 0);
        } else if (league.rewardKind === 'magic_item' && league.rewardMagicItem) {
          const cap = MAGIC_ITEM_DEFS[league.rewardMagicItem]?.maxStack ?? MAX_MAGIC_ITEM_STACK;
          next.magicItems = {
            ...curr.magicItems,
            [league.rewardMagicItem]: Math.min(
              cap,
              (curr.magicItems[league.rewardMagicItem] || 0) + (league.rewardMagicQty ?? 1)
            ),
          };
        }
        return next;
      });

      logActivity('magic', `${league.name} Mükafatı`, `${league.rewardLabel} alındı.`);
      notify(`${league.name} mükafatı alındı: ${league.rewardLabel}!`);
    },
    [logActivity, notify]
  );

  const handleShareProfileToClan = useCallback(
    (summaryText: string) => {
      handleSendClanMessage(summaryText, 'text');
      notify('Profil klan söhbətində paylaşıldı!');
    },
    [handleSendClanMessage, notify]
  );

  const handleSaveBattlePhoto = useCallback(
    (card: BattlePhotoCard) => {
      setGameState((prev) => {
        const existing = prev.battleGallery || [];
        const filtered = existing.filter((c) => c.id !== card.id && (!card.replayId || c.replayId !== card.replayId));
        return {
          ...prev,
          battleGallery: [card, ...filtered].slice(0, 24),
        };
      });
      notify('Döyüş şəkli Qalereyada saxlandı!');
      logActivity('raid', 'Döyüş şəkli saxlandı', card.title);
    },
    [logActivity, notify]
  );

  const handleToggleGalleryFavorite = useCallback((id: string) => {
    setGameState((prev) => ({
      ...prev,
      battleGallery: (prev.battleGallery || []).map((c) =>
        c.id === id ? { ...c, favorite: !c.favorite } : c
      ),
    }));
  }, []);

  const handleDeleteGalleryCard = useCallback(
    (id: string) => {
      setGameState((prev) => ({
        ...prev,
        battleGallery: (prev.battleGallery || []).filter((c) => c.id !== id),
      }));
      notify('Şəkil qalereyadan silindi.');
    },
    [notify]
  );

  const handleCloseAllApps = () => {
    sound.playTap();
    setGameRunning(false);
    setBuilderBaseRunning(false);
    setClanRunning(false);
    setGalleryRunning(false);
    setWikiRunning(false);
    setProfileRunning(false);
    setGameMode('village');
    setScreen('home');
  };

  const handleResetSave = () => {
    sound.playTap();
    const fresh = clearGameState();
    setGameState(fresh);
    setGameMode('village');
    notify('Kənd başlanğıc vəziyyətinə sıfırlandı.');
  };

  const handleExportSave = () => {
    sound.playTap();
    const json = exportSaveJson(gameState);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `clash-kend-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    logActivity('system', 'Yedək yaradıldı', 'Kənd məlumatları JSON faylı kimi yükləndi.');
    notify('Kənd yedəyi yükləndi (JSON).');
  };

  const handleImportSave = (raw: string) => {
    const restored = importSaveJson(raw);
    if (!restored) {
      sound.playError();
      notify('Yedək faylı düzgün deyil.');
      return;
    }
    sound.playUpgradeComplete();
    setGameState(restored);
    setGameMode('village');
    notify('Kənd yedəkdən uğurla bərpa olundu!');
  };

  const handleNotificationClick = (notif: AndroidNotification) => {
    setNotification(null);
    setPrefs((p) => ({
      ...p,
      notificationHistory: p.notificationHistory.map((item) =>
        item.id === notif.id ? { ...item, read: true } : item
      ),
    }));
    sound.playOpenApp();
    if (notif.action === 'builder_base') {
      setScreen('builder_base');
      return;
    }
    setGameRunning(true);
    setScreen('game');
    setGameMode('village');
    if (notif.action === 'quests' || notif.action === 'army') {
      setOpenDrawerSignal(notif.action);
    }
  };

  const handleNotificationToneChange = (tone: NotificationTone) => {
    sound.setNotificationTone(tone);
    if (tone !== 'silent') {
      sound.playNotification(tone);
    }
    setPrefs((p) => ({ ...p, notificationTone: tone }));
  };

  const handleHomeHarvestResource = useCallback(
    (target: 'all' | 'gold' | 'elixir' | 'dark_elixir' = 'all') => {
      const prev = gameStateRef.current;
      const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(prev.buildings);
      let nextGold = prev.gold;
      let nextElixir = prev.elixir;
      let nextDark = prev.darkElixir;
      let goldGained = 0;
      let elixirGained = 0;
      let darkGained = 0;

      const nextBuildings = prev.buildings.map((b) => {
        if (b.buildEndsAt || b.storedResource < 1) return b;
        if ((target === 'all' || target === 'gold') && b.type === 'gold_mine') {
          const take = Math.min(Math.max(0, maxGold - nextGold), Math.floor(b.storedResource));
          if (take > 0) {
            nextGold += take;
            goldGained += take;
            return { ...b, storedResource: b.storedResource - take };
          }
        }
        if ((target === 'all' || target === 'elixir') && b.type === 'elixir_collector') {
          const take = Math.min(Math.max(0, maxElixir - nextElixir), Math.floor(b.storedResource));
          if (take > 0) {
            nextElixir += take;
            elixirGained += take;
            return { ...b, storedResource: b.storedResource - take };
          }
        }
        if ((target === 'all' || target === 'dark_elixir') && b.type === 'dark_elixir_drill') {
          const take = Math.min(Math.max(0, maxDarkElixir - nextDark), Math.floor(b.storedResource));
          if (take > 0) {
            nextDark += take;
            darkGained += take;
            return { ...b, storedResource: b.storedResource - take };
          }
        }
        return b;
      });

      if (goldGained === 0 && elixirGained === 0 && darkGained === 0) {
        sound.playError();
        notify('Anbarlar doludur və ya yığılacaq resurs yoxdur.');
        return;
      }

      if (goldGained > 0) sound.playCoin();
      else sound.playElixir();

      const totalQuestLoot = goldGained + elixirGained;
      setGameState((curr) => ({
        ...curr,
        gold: curr.gold + goldGained,
        elixir: curr.elixir + elixirGained,
        darkElixir: curr.darkElixir + darkGained,
        buildings: nextBuildings,
        dailyQuests: {
          ...curr.dailyQuests,
          resourcesCollected: curr.dailyQuests.resourcesCollected + totalQuestLoot,
        },
      }));

      const parts: string[] = [];
      if (goldGained > 0) parts.push(`+${formatNumber(goldGained)} Qızıl`);
      if (elixirGained > 0) parts.push(`+${formatNumber(elixirGained)} Eliksir`);
      if (darkGained > 0) parts.push(`+${formatNumber(darkGained)} Qara Eliksir`);
      const summaryText = parts.join(' · ');
      logActivity('loot', 'Vidcetdən resurs yığıldı', summaryText);
      notify(`Yığıldı: ${summaryText}`);
    },
    [logActivity, notify]
  );

  const handleHomeFinishBuilder = useCallback(
    (buildingId: string) => {
      const prev = gameStateRef.current;
      const b = prev.buildings.find((item) => item.id === buildingId);
      if (!b || !b.buildEndsAt) return;
      const remSec = Math.max(0, (b.buildEndsAt - Date.now()) / 1000);
      const gemCost = getGemCostForSeconds(remSec);
      if (prev.gems < gemCost) {
        sound.playError();
        notify('Bu tikintini bitirmək üçün Daşın çatmır.');
        return;
      }
      const def = BUILDING_DEFS[b.type];
      sound.playUpgradeComplete();
      setGameState((curr) => ({
        ...curr,
        gems: curr.gems - gemCost,
        buildings: curr.buildings.map((item) =>
          item.id === buildingId
            ? {
                ...item,
                buildEndsAt: null,
                level: item.isNewBuild ? item.level : item.level + 1,
                isNewBuild: false,
              }
            : item
        ),
        stats: {
          ...curr.stats,
          totalUpgrades: curr.stats.totalUpgrades + 1,
        },
      }));
      logActivity('build', `${def.name} sürətləndirildi`, `Vidcetdən ${gemCost} daşla tamamlandı.`);
      notify(`${def.name} hazır oldu!`);
    },
    [logActivity, notify]
  );

  const nowSnapshot = Date.now();
  const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(gameState.buildings);
  const boostActive =
    Boolean(gameState.magicBoosts?.resourceBoostEndsAt && gameState.magicBoosts.resourceBoostEndsAt > nowSnapshot);
  const boostMult = boostActive ? RESOURCE_POTION_MULTIPLIER : 1;

  let pendingGold = 0;
  let pendingElixir = 0;
  let pendingDarkElixir = 0;
  let collectorCapGold = 0;
  let collectorCapElixir = 0;
  let collectorCapDark = 0;
  let goldRatePerMin = 0;
  let elixirRatePerMin = 0;
  let darkRatePerMin = 0;

  for (const b of gameState.buildings) {
    if (b.type === 'gold_mine') {
      pendingGold += Math.floor(b.storedResource);
      collectorCapGold += getCollectorCapacity('gold_mine', b.level);
      if (!b.buildEndsAt) goldRatePerMin += Math.round(getCollectorRatePerMinute('gold_mine', b.level) * boostMult);
    } else if (b.type === 'elixir_collector') {
      pendingElixir += Math.floor(b.storedResource);
      collectorCapElixir += getCollectorCapacity('elixir_collector', b.level);
      if (!b.buildEndsAt) {
        elixirRatePerMin += Math.round(getCollectorRatePerMinute('elixir_collector', b.level) * boostMult);
      }
    } else if (b.type === 'dark_elixir_drill') {
      pendingDarkElixir += Math.floor(b.storedResource);
      collectorCapDark += getCollectorCapacity('dark_elixir_drill', b.level);
      if (!b.buildEndsAt) {
        darkRatePerMin += Math.round(getCollectorRatePerMinute('dark_elixir_drill', b.level) * boostMult);
      }
    }
  }
  const pendingLoot = pendingGold + pendingElixir + pendingDarkElixir;

  const activeBuilders = gameState.buildings
    .filter((b): b is typeof b & { buildEndsAt: number } => b.buildEndsAt !== null)
    .map((b) => {
      const targetLevel = b.isNewBuild ? b.level : b.level + 1;
      return {
        id: b.id,
        name: BUILDING_DEFS[b.type].name,
        targetLevel,
        endsAt: b.buildEndsAt,
        totalSec: Math.max(1, getBuildingBuildTime(b.type, targetLevel)),
      };
    })
    .sort((a, b) => a.endsAt - b.endsAt);

  const activeResearch = gameState.activeResearch
    ? {
        name:
          gameState.activeResearch.kind === 'troop'
            ? TROOP_DEFS[gameState.activeResearch.type as keyof typeof TROOP_DEFS]?.name ?? 'Əsgər'
            : gameState.activeResearch.kind === 'siege'
            ? SIEGE_DEFS[gameState.activeResearch.type as SiegeMachineType]?.name ?? 'Mühasirə'
            : SPELL_DEFS[gameState.activeResearch.type as keyof typeof SPELL_DEFS]?.name ?? 'İksir',
        targetLevel:
          gameState.activeResearch.kind === 'troop'
            ? Math.min(
                5,
                (gameState.troopLevels[gameState.activeResearch.type as keyof typeof gameState.troopLevels] || 1) + 1
              )
            : gameState.activeResearch.kind === 'siege'
            ? Math.min(
                4,
                ((gameState.siegeLevels ?? createInitialSiegeLevels())[gameState.activeResearch.type as SiegeMachineType] || 1) + 1
              )
            : Math.min(
                5,
                (gameState.spellLevels?.[gameState.activeResearch.type as keyof typeof gameState.spellLevels] || 1) + 1
              ),
        startedAt: gameState.activeResearch.startedAt,
        endsAt: gameState.activeResearch.endsAt,
      }
    : null;

  const activeSuperTroops = getActiveSuperTroopTypes(gameState.superTroopBoosts, nowSnapshot).map((type) => ({
    type,
    name: SUPER_TROOP_DEFS[type].superName,
    endsAt: gameState.superTroopBoosts?.[type] ?? nowSnapshot,
  }));

  const snapshot = {
    thLevel: getTownHallLevel(gameState.buildings),
    gold: gameState.gold,
    elixir: gameState.elixir,
    darkElixir: gameState.darkElixir,
    maxGold,
    maxElixir,
    maxDarkElixir,
    gems: gameState.gems,
    trophies: gameState.trophies,
    armyReady: getTotalArmyCount(gameState.army),
    armyUsed: getArmyUsed(gameState.army, gameState.trainingQueue),
    armyCap: getArmyCapacity(gameState.buildings),
    pendingLoot,
    pendingGold,
    pendingElixir,
    pendingDarkElixir,
    collectorCapGold,
    collectorCapElixir,
    collectorCapDark,
    goldRatePerMin,
    elixirRatePerMin,
    darkRatePerMin,
    buildersBusy: activeBuilders.length,
    buildersTotal: getBuilderCapacity(gameState.buildings),
    activeBuilders,
    activeResearch,
    activeSuperTroops,
    trainingCount: gameState.trainingQueue.length,
    trainingEndsAt:
      gameState.trainingQueue.length > 0
        ? gameState.trainingQueue[gameState.trainingQueue.length - 1].endsAt
        : null,
    resourceBoostEndsAt: gameState.magicBoosts?.resourceBoostEndsAt ?? null,
  };

  const lockScreenTimers: LockScreenTimerItem[] = [];
  for (const slot of gameState.clanCapital?.forgeSlots ?? []) {
    lockScreenTimers.push({
      id: `lock-forge-${slot.id}`,
      kind: 'forge',
      title: `+${formatNumber(slot.capitalGoldReward)} Paytaxt Qızılı`,
      subtitle: 'Paytaxt Dəmirçixanası',
      endsAt: slot.endsAt,
      totalSec: Math.max(1, Math.round((slot.endsAt - slot.startedAt) / 1000)),
    });
  }
  if (
    gameState.builderBase?.clockTowerBoostEndsAt &&
    gameState.builderBase.clockTowerBoostEndsAt > nowSnapshot
  ) {
    lockScreenTimers.push({
      id: 'lock-clock-tower',
      kind: 'boost',
      title: 'Saat Qülləsi (10×)',
      subtitle: 'Gecə Kəndi sürətlənib',
      endsAt: gameState.builderBase.clockTowerBoostEndsAt,
    });
  }

  return (
    <AndroidShell
      screen={screen}
      onScreenChange={(next) => {
        sound.playTap();
        setScreen(next);
      }}
      gameRunning={gameRunning}
      builderBaseRunning={builderBaseRunning}
      clanRunning={clanRunning}
      galleryRunning={galleryRunning}
      wikiRunning={wikiRunning}
      profileRunning={profileRunning}
      onLaunchGame={handleLaunchGame}
      onLaunchAction={handleLaunchAction}
      onLaunchClan={handleLaunchClan}
      onLaunchGallery={handleLaunchGallery}
      onLaunchWiki={handleLaunchWiki}
      onLaunchProfile={handleLaunchProfile}
      onCloseGame={handleCloseGame}
      onCloseBuilderBase={handleCloseBuilderBase}
      onCloseClan={handleCloseClan}
      onCloseGallery={handleCloseGallery}
      onCloseWiki={handleCloseWiki}
      onCloseProfile={handleCloseProfile}
      unclaimedLeagueRewardsCount={getUnclaimedLeagueRewardCount(gameState)}
      galleryCount={(gameState.battleGallery ?? []).length}
      onCloseAllApps={handleCloseAllApps}
      builderBaseSnapshot={{
        bhLevel: gameState.builderBase?.builderHallLevel ?? 3,
        builderGold: gameState.builderBase?.builderGold ?? 0,
        builderElixir: gameState.builderBase?.builderElixir ?? 0,
        trophiesBB: gameState.builderBase?.trophiesBB ?? 0,
      }}
      clanSnapshot={{
        messageCount: (gameState.clanChat || []).length,
        lastMessage:
          gameState.clanChat && gameState.clanChat.length > 0
            ? gameState.clanChat[gameState.clanChat.length - 1].text
            : 'Klana qoşul və yazış.',
      }}
      onBackPress={() => {
        sound.playTap();
        setBackSignal((s) => s + 1);
      }}
      muted={prefs.muted}
      onToggleMute={() => {
        setPrefs((p) => {
          const next = !p.muted;
          if (!next) {
            sound.setMuted(false);
            sound.playTap();
          }
          return { ...p, muted: next };
        });
      }}
      musicEnabled={prefs.musicEnabled}
      onToggleMusic={() => {
        setPrefs((p) => {
          const next = !p.musicEnabled;
          if (next && p.muted) {
            return { ...p, musicEnabled: true, muted: false };
          }
          return { ...p, musicEnabled: next };
        });
      }}
      lightingMode={prefs.lightingMode}
      onCycleLighting={() => {
        sound.playTap();
        setPrefs((p) => ({
          ...p,
          lightingMode: p.lightingMode === 'auto' ? 'day' : p.lightingMode === 'day' ? 'night' : 'auto',
        }));
      }}
      isNight={isNight}
      nightFilter={prefs.nightFilter}
      onToggleNightFilter={() => {
        sound.playTap();
        setPrefs((p) => ({ ...p, nightFilter: !p.nightFilter }));
      }}
      nightFilterIntensity={prefs.nightFilterIntensity}
      onNightFilterIntensityChange={(nightFilterIntensity) =>
        setPrefs((p) => ({ ...p, nightFilterIntensity }))
      }
      pinLockEnabled={prefs.pinLockEnabled}
      onTogglePinLock={() => {
        sound.playTap();
        setPrefs((p) => ({ ...p, pinLockEnabled: !p.pinLockEnabled }));
      }}
      pinCode={prefs.pinCode}
      onPinCodeChange={(pinCode) => {
        sound.playTap();
        setPrefs((p) => ({ ...p, pinCode }));
        notify('Kilid ekranı PIN kodu yeniləndi.');
      }}
      lockScreenTimers={lockScreenTimers}
      brightness={prefs.brightness}
      onBrightnessChange={(brightness) => setPrefs((p) => ({ ...p, brightness }))}
      wallpaper={prefs.wallpaper}
      onWallpaperChange={(wallpaper) => {
        sound.playTap();
        setPrefs((p) => ({ ...p, wallpaper }));
      }}
      accentTheme={prefs.accentTheme}
      onAccentThemeChange={(accentTheme) => {
        sound.playTap();
        setPrefs((p) => ({ ...p, accentTheme }));
      }}
      showGrid={gameState.showGrid}
      onToggleGrid={() => {
        sound.playTap();
        setGameState((s) => ({ ...s, showGrid: !s.showGrid }));
      }}
      batteryPct={prefs.batteryPct}
      lastSavedAt={gameState.lastSavedAt}
      onResetSave={handleResetSave}
      onExportSave={handleExportSave}
      onImportSave={handleImportSave}
      activityLog={gameState.activityLog || []}
      onClearActivity={() => setGameState((prev) => ({ ...prev, activityLog: [] }))}
      notification={notification}
      onDismissNotification={() => setNotification(null)}
      onNotificationClick={handleNotificationClick}
      snapshot={snapshot}
      widgetSettings={prefs.widgetSettings}
      onUpdateWidgetSettings={(widgetSettings) => {
        setPrefs((p) => ({ ...p, widgetSettings }));
      }}
      onResetWidgetSettings={() => {
        sound.playTap();
        setPrefs((p) => ({
          ...p,
          widgetSettings: {
            ...DEFAULT_HOME_WIDGET_SETTINGS,
            widgets: DEFAULT_HOME_WIDGET_SETTINGS.widgets.map((w) => ({ ...w })),
          },
        }));
        notify('Vidcet düzülüşü standart vəziyyətə qaytarıldı.');
      }}
      onHarvestResource={handleHomeHarvestResource}
      onFinishBuilderWithGems={handleHomeFinishBuilder}
      onLaunchBuilderBase={handleLaunchBuilderBase}
      notificationHistory={prefs.notificationHistory}
      notificationTone={prefs.notificationTone}
      onNotificationToneChange={handleNotificationToneChange}
      onMarkAllNotificationsRead={() => {
        sound.playTap();
        setPrefs((p) => ({
          ...p,
          notificationHistory: p.notificationHistory.map((item) => ({ ...item, read: true })),
        }));
      }}
      onClearNotifications={() => {
        sound.playTap();
        setPrefs((p) => ({ ...p, notificationHistory: [] }));
      }}
      onDeleteNotification={(id) => {
        sound.playTap();
        setPrefs((p) => ({
          ...p,
          notificationHistory: p.notificationHistory.filter((item) => item.id !== id),
        }));
      }}
      clanContent={
        <ClanSocialApp
          state={gameState}
          onSendMessage={handleSendClanMessage}
          onReact={handleReactToClanMessage}
          onWatchReplay={(replay) => {
            sound.playTap();
            setClanReplay(replay);
          }}
          onRequestReinforcements={handleClanRequestReinforcements}
          onBackHome={() => {
            sound.playTap();
            setScreen('home');
          }}
        />
      }
      builderBaseContent={
        <BuilderBaseView
          state={gameState}
          setState={setGameState}
          onNotify={notify}
          onPushNotification={pushNotification}
          onExit={() => {
            sound.playTap();
            setScreen('home');
          }}
        />
      }
      galleryContent={
        <PhotoGalleryApp
          cards={gameState.battleGallery ?? []}
          onToggleFavorite={handleToggleGalleryFavorite}
          onDeleteCard={handleDeleteGalleryCard}
          onWatchReplay={(replay) => {
            sound.playOpenApp();
            setWatchingGalleryReplay(replay);
          }}
          onShareToClan={handleSharePhotoToClan}
          onOpenClanChat={() => {
            sound.playOpenApp();
            setScreen('clan');
          }}
          onClose={() => {
            sound.playTap();
            setScreen('home');
          }}
        />
      }
      wikiContent={
        <StrategyWikiApp
          state={gameState}
          onOpenArmyDrawer={() => handleLaunchAction('army')}
          onClose={() => {
            sound.playTap();
            setScreen('home');
          }}
        />
      }
      profileContent={
        <ProfileLeagueApp
          state={gameState}
          onUpdateChiefName={handleUpdateChiefName}
          onClaimLeagueReward={handleClaimLeagueReward}
          onShareProfileToClan={handleShareProfileToClan}
          onOpenClanChat={() => {
            sound.playOpenApp();
            setScreen('clan');
          }}
          onClose={() => {
            sound.playTap();
            setScreen('home');
          }}
        />
      }
    >
      {gameRunning && (
        <ClashGame
          state={gameState}
          setState={setGameState}
          mode={gameMode}
          setMode={setGameMode}
          isNight={isNight}
          backSignal={backSignal}
          openDrawerSignal={openDrawerSignal}
          onClearDrawerSignal={clearDrawerSignal}
          onPushNotification={pushNotification}
          onLogActivity={logActivity}
          onShareReplayToClan={handleShareReplayToClan}
          onSaveBattlePhoto={handleSaveBattlePhoto}
          onNotify={notify}
        />
      )}

      {clanReplay && (
        <ReplayModal
          replay={clanReplay}
          isNight={isNight}
          onSaveBattlePhoto={handleSaveBattlePhoto}
          isSavedToGallery={(gameState.battleGallery ?? []).some((c) => c.replayId === clanReplay.id)}
          onClose={() => setClanReplay(null)}
        />
      )}

      {watchingGalleryReplay && (
        <ReplayModal
          replay={watchingGalleryReplay}
          isNight={isNight}
          onSaveBattlePhoto={handleSaveBattlePhoto}
          isSavedToGallery={(gameState.battleGallery ?? []).some((c) => c.replayId === watchingGalleryReplay.id)}
          onClose={() => setWatchingGalleryReplay(null)}
        />
      )}

      {toast && (
        <div className="fixed top-[88px] left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-xl bg-neutral-950/92 border border-amber-400/40 text-xs sm:text-sm font-semibold text-white shadow-2xl pointer-events-none animate-pop-in whitespace-nowrap max-w-[92vw] truncate">
          {toast}
        </div>
      )}
    </AndroidShell>
  );
}
