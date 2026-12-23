import { useCallback, useEffect, useRef, useState } from 'react';
import { AndroidShell } from './components/android/AndroidShell';
import { ClashGame } from './components/game/ClashGame';
import { getTotalArmyCount, getTownHallLevel } from './game/config';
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
  const [openDrawerSignal, setOpenDrawerSignal] = useState<'quests' | 'army' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [notification, setNotification] = useState<AndroidNotification | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const notifTimerRef = useRef<number | null>(null);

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

  const snapshot = {
    thLevel: getTownHallLevel(gameState.buildings),
    gold: gameState.gold,
    elixir: gameState.elixir,
    darkElixir: gameState.darkElixir,
    trophies: gameState.trophies,
    armyReady: getTotalArmyCount(gameState.army),
    pendingLoot,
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
          onNotify={notify}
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
