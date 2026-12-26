import { useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Delete,
  Flame,
  FlaskConical,
  Hammer,
  Lock,
  Moon,
  Shield,
  Sparkles,
  Unlock,
  Users,
} from 'lucide-react';
import { formatDuration, formatNumber } from '../../game/config';
import { sound } from '../../game/sound';
import type { HomeSnapshot } from './HomeWidgets';

export interface LockScreenTimerItem {
  id: string;
  kind: 'build' | 'lab' | 'army' | 'forge' | 'boost';
  title: string;
  subtitle: string;
  endsAt: number;
  totalSec?: number;
}

interface LockScreenProps {
  hours: string;
  minutes: string;
  dateLabel: string;
  nowMs: number;
  wallpaperUrl: string;
  wallpaperIsEmerald: boolean;
  wallpaperBgClass: string;
  wallpaperFailed: boolean;
  isNight: boolean;
  pinLockEnabled: boolean;
  expectedPin: string;
  snapshot: HomeSnapshot;
  extraTimers: LockScreenTimerItem[];
  unreadNotifCount: number;
  onUnlock: () => void;
}

export function LockScreen({
  hours,
  minutes,
  dateLabel,
  nowMs,
  wallpaperUrl,
  wallpaperIsEmerald,
  wallpaperBgClass,
  wallpaperFailed,
  isNight,
  pinLockEnabled,
  expectedPin,
  snapshot,
  extraTimers,
  unreadNotifCount,
  onUnlock,
}: LockScreenProps) {
  const [entered, setEntered] = useState('');
  const [errorShake, setErrorShake] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Build unified live timers list
  const timers: LockScreenTimerItem[] = [];

  for (const b of snapshot.activeBuilders) {
    if (b.endsAt > nowMs) {
      timers.push({
        id: `lock-b-${b.id}`,
        kind: 'build',
        title: `${b.name} (Sv.${b.targetLevel})`,
        subtitle: 'İnşaatçı işləyir',
        endsAt: b.endsAt,
        totalSec: b.totalSec,
      });
    }
  }

  if (snapshot.activeResearch && snapshot.activeResearch.endsAt > nowMs) {
    timers.push({
      id: 'lock-lab',
      kind: 'lab',
      title: `${snapshot.activeResearch.name} (Sv.${snapshot.activeResearch.targetLevel})`,
      subtitle: 'Laboratoriya tədqiqatı',
      endsAt: snapshot.activeResearch.endsAt,
      totalSec: Math.max(1, Math.round((snapshot.activeResearch.endsAt - snapshot.activeResearch.startedAt) / 1000)),
    });
  }

  if (snapshot.trainingEndsAt && snapshot.trainingEndsAt > nowMs && snapshot.trainingCount > 0) {
    timers.push({
      id: 'lock-army',
      kind: 'army',
      title: `${snapshot.trainingCount} əsgər növbədə`,
      subtitle: 'Ordu təlimi',
      endsAt: snapshot.trainingEndsAt,
    });
  }

  if (snapshot.resourceBoostEndsAt && snapshot.resourceBoostEndsAt > nowMs) {
    timers.push({
      id: 'lock-res-boost',
      kind: 'boost',
      title: 'Resurs İksiri (2×)',
      subtitle: 'Mədənlər sürətlənib',
      endsAt: snapshot.resourceBoostEndsAt,
    });
  }

  for (const st of snapshot.activeSuperTroops) {
    if (st.endsAt > nowMs) {
      timers.push({
        id: `lock-super-${st.type}`,
        kind: 'boost',
        title: st.name,
        subtitle: 'Super Gücləndirmə',
        endsAt: st.endsAt,
      });
    }
  }

  for (const extra of extraTimers) {
    timers.push(extra);
  }

  const handleDigit = (digit: string) => {
    if (entered.length >= 4) return;
    sound.playTap();
    setErrorText(null);
    const next = entered + digit;
    setEntered(next);
    if (next.length === 4) {
      if (next === expectedPin) {
        sound.playOpenApp();
        window.setTimeout(() => {
          setEntered('');
          onUnlock();
        }, 120);
      } else {
        sound.playError();
        setErrorShake(true);
        setErrorText('Yanlış PIN kod');
        window.setTimeout(() => {
          setErrorShake(false);
          setEntered('');
        }, 420);
      }
    }
  };

  const handleBackspace = () => {
    if (entered.length === 0) return;
    sound.playTap();
    setErrorText(null);
    setEntered((prev) => prev.slice(0, -1));
  };

  // Support physical keyboard number keys when Lock Screen is active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!pinLockEnabled) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          sound.playOpenApp();
          onUnlock();
        }
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const renderTimerIcon = (kind: LockScreenTimerItem['kind']) => {
    switch (kind) {
      case 'build':
        return <Hammer className="w-3.5 h-3.5 text-amber-300" />;
      case 'lab':
        return <FlaskConical className="w-3.5 h-3.5 text-sky-300" />;
      case 'army':
        return <Users className="w-3.5 h-3.5 text-fuchsia-300" />;
      case 'forge':
        return <Flame className="w-3.5 h-3.5 text-orange-300" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-emerald-300" />;
    }
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-between p-4 sm:p-6 overflow-y-auto thin-scroll">
      {wallpaperIsEmerald && !wallpaperFailed ? (
        <img
          src={wallpaperUrl}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover scale-105 blur-md transition-all ${
            isNight ? 'brightness-50' : 'brightness-65'
          }`}
        />
      ) : (
        <div
          className={`absolute inset-0 scale-105 blur-sm ${wallpaperBgClass} ${
            isNight ? 'brightness-60' : 'brightness-75'
          }`}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/75" />

      {/* Top Clock & Live Status */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center mt-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white/80 mb-2">
          <Lock className="w-3.5 h-3.5 text-amber-300" />
          <span>Kilid Ekranı</span>
          {unreadNotifCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 text-amber-300 tabular-nums">
                <Bell className="w-3 h-3" />
                {unreadNotifCount} bildiriş
              </span>
            </>
          )}
        </div>

        <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-white tabular-nums drop-shadow-xl">
          {hours}:{minutes}
        </div>
        <div className="text-xs sm:text-sm font-medium text-white/85 mt-1">{dateLabel}</div>

        {/* Live Timers Deck */}
        <div className="w-full mt-4 rounded-2xl bg-neutral-950/65 backdrop-blur-md border border-white/15 p-3 text-left shadow-xl">
          <div className="flex items-center justify-between text-[11px] font-bold text-neutral-300 mb-2">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              Canlı Kənd və Paytaxt Taymerləri
            </span>
            <span className="text-neutral-400 tabular-nums">
              {timers.length > 0 ? `${timers.length} aktiv` : `TH ${snapshot.thLevel}`}
            </span>
          </div>

          {timers.length === 0 ? (
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-300 py-1">
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-300" />
                {snapshot.pendingLoot > 0
                  ? `${formatNumber(snapshot.pendingLoot)} yığılmamış resurs hazırdır`
                  : 'Bütün inşaatçılar və ocaqlar boşdur'}
              </span>
              <span className="text-[11px] text-amber-300 font-semibold tabular-nums">
                {snapshot.buildersTotal - snapshot.buildersBusy}/{snapshot.buildersTotal} azad
              </span>
            </div>
          ) : (
            <div className="space-y-2 max-h-32 overflow-y-auto thin-scroll pr-1">
              {timers.slice(0, 4).map((t) => {
                const remSec = Math.max(0, Math.ceil((t.endsAt - nowMs) / 1000));
                const ready = remSec <= 0;
                const pct =
                  t.totalSec && t.totalSec > 0
                    ? Math.min(100, Math.max(6, Math.round(((t.totalSec - remSec) / t.totalSec) * 100)))
                    : null;
                return (
                  <div key={t.id} className="rounded-xl bg-white/5 border border-white/10 px-2.5 py-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-white truncate">
                        {renderTimerIcon(t.kind)}
                        <span className="truncate">{t.title}</span>
                      </span>
                      <span
                        className={`font-bold tabular-nums shrink-0 flex items-center gap-1 ${
                          ready ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {ready ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            Hazır
                          </>
                        ) : (
                          formatDuration(remSec)
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-neutral-400 mt-0.5">
                      <span>{t.subtitle}</span>
                    </div>
                    {pct !== null && (
                      <div className="mt-1.5 h-1 rounded-full bg-neutral-900 overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom PIN Keypad or Quick Unlock */}
      <div className="relative z-10 w-full max-w-[290px] my-auto pt-3 pb-1 flex flex-col items-center">
        {pinLockEnabled ? (
          <div className={`w-full flex flex-col items-center ${errorShake ? 'animate-screen-shake' : ''}`}>
            <div className="text-xs font-semibold text-white/90 mb-2">
              {errorText ? (
                <span className="text-rose-300">{errorText}</span>
              ) : (
                <span>
                  Açmaq üçün 4 rəqəmli PIN daxil et
                  {expectedPin === '1234' ? ' (1234)' : ''}
                </span>
              )}
            </div>

            {/* 4 PIN Dots */}
            <div className="flex items-center gap-3.5 mb-4">
              {[0, 1, 2, 3].map((idx) => {
                const filled = idx < entered.length;
                return (
                  <span
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                      errorText
                        ? 'bg-rose-400 border-rose-300 scale-110'
                        : filled
                        ? 'bg-amber-300 border-amber-200 scale-115 shadow-[0_0_8px_rgba(252,211,77,0.75)]'
                        : 'bg-white/10 border-white/40'
                    }`}
                  />
                );
              })}
            </div>

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-2.5 w-full">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="h-12 sm:h-13 rounded-2xl bg-neutral-900/70 hover:bg-white/20 active:scale-95 border border-white/15 backdrop-blur-md font-display text-lg font-bold text-white transition-all cursor-pointer tabular-nums"
                >
                  {digit}
                </button>
              ))}
              <div className="h-12 sm:h-13 flex items-center justify-center">
                {isNight && <Moon className="w-4 h-4 text-indigo-300/60" />}
              </div>
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="h-12 sm:h-13 rounded-2xl bg-neutral-900/70 hover:bg-white/20 active:scale-95 border border-white/15 backdrop-blur-md font-display text-lg font-bold text-white transition-all cursor-pointer tabular-nums"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                className="h-12 sm:h-13 rounded-2xl bg-neutral-900/50 hover:bg-white/15 active:scale-95 border border-white/10 backdrop-blur-md flex items-center justify-center text-neutral-300 hover:text-white transition-all cursor-pointer"
                aria-label="Sil"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              sound.playOpenApp();
              onUnlock();
            }}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-sm shadow-2xl transition-transform active:scale-95 cursor-pointer"
          >
            <Unlock className="w-4 h-4" />
            Kilidi aç
          </button>
        )}
      </div>

      <div className="relative z-10 text-[11px] text-white/60">
        Təhlükəsizlik ayarlarını Sürətli Tənzimləmələrdən dəyiş
      </div>
    </div>
  );
}
