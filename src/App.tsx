import { useCallback, useEffect, useRef, useState } from 'react';
import { AndroidShell } from './components/android/AndroidShell';
import { ClashGame } from './components/game/ClashGame';
import { getTownHallLevel } from './game/config';
import { sound } from './game/sound';
import {
  clearGameState,
  loadAndroidPrefs,
  loadGameState,
  saveAndroidPrefs,
  saveGameState,
} from './game/storage';
import type { AndroidScreen, GameState } from './game/types';

export default function App() {
  const [initial] = useState(() => loadGameState());
  const [prefs, setPrefs] = useState(() => {
    const loaded = loadAndroidPrefs();
    sound.setMuted(loaded.muted);
    return loaded;
  });

  const [gameState, setGameState] = useState<GameState>(initial.state);
  const [screen, setScreen] = useState<AndroidScreen>('home');
  const [gameRunning, setGameRunning] = useState(false);
  const [gameMode, setGameMode] = useState<'village' | 'raid'>('village');
  const [backSignal, setBackSignal] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Offline collector catch-up greeting
  useEffect(() => {
    if (initial.offlineCollectedMinutes > 0) {
      notify(`Xoş gəldin! ${initial.offlineCollectedMinutes} dəq ərzində resurslar toplandı.`);
    }
  }, [initial.offlineCollectedMinutes, notify]);

  // Automatic localStorage persistence (debounced lightly)
  useEffect(() => {
    const id = window.setTimeout(() => {
      saveGameState(gameState);
    }, 350);
    return () => window.clearTimeout(id);
  }, [gameState]);

  // Save Android prefs
  useEffect(() => {
    sound.setMuted(prefs.muted);
    saveAndroidPrefs(prefs);
  }, [prefs]);

  // Save immediately before closing tab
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

  const pendingLoot = gameState.buildings
    .filter((b) => b.type === 'gold_mine' || b.type === 'elixir_collector')
    .reduce((sum, b) => sum + Math.floor(b.storedResource), 0);

  const snapshot = {
    thLevel: getTownHallLevel(gameState.buildings),
    gold: gameState.gold,
    elixir: gameState.elixir,
    trophies: gameState.trophies,
    armyReady: gameState.army.barbarian + gameState.army.archer + gameState.army.giant,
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
      snapshot={snapshot}
    >
      {gameRunning && (
        <ClashGame
          state={gameState}
          setState={setGameState}
          mode={gameMode}
          setMode={setGameMode}
          backSignal={backSignal}
          onNotify={notify}
        />
      )}

      {/* Subtle in-app toast notification */}
      {toast && (
        <div className="fixed top-[88px] left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-xl bg-neutral-950/92 border border-amber-400/40 text-xs sm:text-sm font-semibold text-white shadow-2xl pointer-events-none animate-pop-in whitespace-nowrap max-w-[92vw] truncate">
          {toast}
        </div>
      )}
    </AndroidShell>
  );
}
