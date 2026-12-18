import {
  createInitialGameState,
  getCollectorCapacity,
  getCollectorRatePerMinute,
  SAVE_KEY,
  SAVE_VERSION,
} from './config';
import type { GameState } from './types';

const PREFS_KEY = 'fm_android_prefs_v1';

export interface AndroidPrefs {
  muted: boolean;
  brightness: number; // 0.5 .. 1
  batteryPct: number;
}

export function loadAndroidPrefs(): AndroidPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { muted: false, brightness: 1, batteryPct: 82 };
    const parsed = JSON.parse(raw) as Partial<AndroidPrefs>;
    return {
      muted: Boolean(parsed.muted),
      brightness: typeof parsed.brightness === 'number' ? Math.min(1, Math.max(0.5, parsed.brightness)) : 1,
      batteryPct: typeof parsed.batteryPct === 'number' ? Math.min(100, Math.max(12, Math.round(parsed.batteryPct))) : 82,
    };
  } catch {
    return { muted: false, brightness: 1, batteryPct: 82 };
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
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      return { state: createInitialGameState(), offlineCollectedMinutes: 0 };
    }
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || parsed.version !== SAVE_VERSION || !Array.isArray(parsed.buildings)) {
      return { state: createInitialGameState(), offlineCollectedMinutes: 0 };
    }

    const now = Date.now();
    const elapsedMs = Math.max(0, Math.min(now - (parsed.lastSavedAt || now), 1000 * 60 * 60 * 12)); // cap 12h
    const elapsedMinutes = elapsedMs / 60000;

    // Catch up collectors & finished builds
    const buildings = parsed.buildings.map((b) => {
      const next = { ...b };
      if (next.buildEndsAt && next.buildEndsAt <= now) {
        next.buildEndsAt = null;
        if (!next.isNewBuild) {
          next.level += 1;
        }
        next.isNewBuild = false;
      }
      if ((next.type === 'gold_mine' || next.type === 'elixir_collector') && !next.buildEndsAt) {
        const rate = getCollectorRatePerMinute(next.type, next.level);
        const cap = getCollectorCapacity(next.type, next.level);
        next.storedResource = Math.min(cap, next.storedResource + rate * elapsedMinutes);
      }
      return next;
    });

    // Catch up training queue
    const army = { ...parsed.army };
    const trainingQueue = (parsed.trainingQueue || []).filter((item) => {
      if (item.endsAt <= now) {
        army[item.type] = (army[item.type] || 0) + 1;
        return false;
      }
      return true;
    });

    return {
      state: {
        ...createInitialGameState(),
        ...parsed,
        buildings,
        army,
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
  } catch {
    // ignore
  }
  const fresh = createInitialGameState();
  saveGameState(fresh);
  return fresh;
}
