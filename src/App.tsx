import { useCallback, useEffect, useRef, useState } from 'react';
import { AndroidShell } from './components/android/AndroidShell';
import { ClanSocialApp } from './components/android/ClanSocialApp';
import { ClashGame } from './components/game/ClashGame';
import { ReplayModal } from './components/game/ReplayModal';
import { generateClanReply } from './game/campaign';
import {
  BUILDING_DEFS,
  generateAllianceDonation,
  getArmyCapacity,
  getArmyUsed,
  getBuilderCapacity,
  getClanCastleCapacity,
  getClanCastleHousingUsed,
  getClanCastleLevel,
  getTotalArmyCount,
  getTownHallLevel,
  SPELL_DEFS,
  TROOP_DEFS,
} from './game/config';
import { sound } from './game/sound';
import {
  clearGameState,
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
  BattleReplay,
  ClanChatMessage,
  GameState,
} from './game/types';

export default function App() {
  const [initial] = useState(() => loadGameState());
  const [prefs, setPrefs] = useState(() => {
    const loaded = loadAndroidPrefs();
    sound.setMuted(loaded.muted);
    sound.setMusicEnabled(loaded.musicEnabled);
    return loaded;
  });

  const [gameState, setGameState] = useState<GameState>(initial.state);
  const [screen, setScreen] = useState<AndroidScreen>('home');
  const [gameRunning, setGameRunning] = useState(false);
  const [gameMode, setGameMode] = useState<'village' | 'raid' | 'defense'>('village');
  const [backSignal, setBackSignal] = useState(0);
  const [openDrawerSignal, setOpenDrawerSignal] = useState<'quests' | 'army' | 'lab' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [notification, setNotification] = useState<AndroidNotification | null>(null);
  const [clanReplay, setClanReplay] = useState<BattleReplay | null>(null);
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
    (title: string, body: string, action?: 'village' | 'quests' | 'army') => {
      sound.playNotification();
      setNotification({
        id: `n-${Date.now()}`,
        title,
        body,
        action,
        createdAt: Date.now(),
      });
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

  // Sync audio & music prefs
  useEffect(() => {
    sound.setMuted(prefs.muted);
    sound.setMusicEnabled(prefs.musicEnabled);
    saveAndroidPrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    const handleUnload = () => saveGameState(gameState);
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [gameState]);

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
    setScreen('clan');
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
    sound.playOpenApp();
    setGameRunning(true);
    setScreen('game');
    setGameMode('village');
    if (notif.action === 'quests' || notif.action === 'army') {
      setOpenDrawerSignal(notif.action);
    }
  };

  const pendingLoot = gameState.buildings
    .filter(
      (b) =>
        b.type === 'gold_mine' || b.type === 'elixir_collector' || b.type === 'dark_elixir_drill'
    )
    .reduce((sum, b) => sum + Math.floor(b.storedResource), 0);

  const activeBuilders = gameState.buildings
    .filter((b): b is typeof b & { buildEndsAt: number } => b.buildEndsAt !== null)
    .map((b) => ({
      id: b.id,
      name: BUILDING_DEFS[b.type].name,
      targetLevel: b.isNewBuild ? b.level : b.level + 1,
      endsAt: b.buildEndsAt,
    }))
    .sort((a, b) => a.endsAt - b.endsAt);

  const activeResearch = gameState.activeResearch
    ? {
        name:
          gameState.activeResearch.kind === 'troop'
            ? TROOP_DEFS[gameState.activeResearch.type as keyof typeof TROOP_DEFS]?.name ?? 'Əsgər'
            : SPELL_DEFS[gameState.activeResearch.type as keyof typeof SPELL_DEFS]?.name ?? 'İksir',
        targetLevel:
          gameState.activeResearch.kind === 'troop'
            ? Math.min(
                5,
                (gameState.troopLevels[gameState.activeResearch.type as keyof typeof gameState.troopLevels] || 1) + 1
              )
            : Math.min(
                5,
                (gameState.spellLevels?.[gameState.activeResearch.type as keyof typeof gameState.spellLevels] || 1) + 1
              ),
        startedAt: gameState.activeResearch.startedAt,
        endsAt: gameState.activeResearch.endsAt,
      }
    : null;

  const snapshot = {
    thLevel: getTownHallLevel(gameState.buildings),
    gold: gameState.gold,
    elixir: gameState.elixir,
    darkElixir: gameState.darkElixir,
    gems: gameState.gems,
    trophies: gameState.trophies,
    armyReady: getTotalArmyCount(gameState.army),
    armyUsed: getArmyUsed(gameState.army, gameState.trainingQueue),
    armyCap: getArmyCapacity(gameState.buildings),
    pendingLoot,
    buildersBusy: activeBuilders.length,
    buildersTotal: getBuilderCapacity(gameState.buildings),
    activeBuilders,
    activeResearch,
    trainingCount: gameState.trainingQueue.length,
    trainingEndsAt:
      gameState.trainingQueue.length > 0
        ? gameState.trainingQueue[gameState.trainingQueue.length - 1].endsAt
        : null,
    resourceBoostEndsAt: gameState.magicBoosts?.resourceBoostEndsAt ?? null,
  };

  return (
    <AndroidShell
      screen={screen}
      onScreenChange={(next) => {
        sound.playTap();
        setScreen(next);
      }}
      gameRunning={gameRunning}
      onLaunchGame={handleLaunchGame}
      onLaunchAction={handleLaunchAction}
      onLaunchClan={handleLaunchClan}
      onCloseGame={handleCloseGame}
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
      clanContent={
        <ClanSocialApp
          state={gameState}
          onSendMessage={handleSendClanMessage}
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
          onNotify={notify}
        />
      )}

      {clanReplay && (
        <ReplayModal
          replay={clanReplay}
          isNight={isNight}
          onClose={() => setClanReplay(null)}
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
