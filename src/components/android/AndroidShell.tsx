import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Activity,
  BatteryCharging,
  BatteryFull,
  Bell,
  ChevronDown,
  ChevronLeft,
  Circle,
  Clock,
  Coins,
  Download,
  Droplet,
  Flame,
  Gem,
  Grid3x3,
  Hammer,
  Layers,
  MessageSquare,
  Microscope,
  Moon,
  Music,
  RotateCcw,
  Shield,
  Sparkles,
  Square,
  Sun,
  Swords,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import type {
  ActivityLogEntry,
  AndroidAccentTheme,
  AndroidNotification,
  AndroidScreen,
  AndroidWallpaper,
  LightingMode,
} from '../../game/types';
import { formatDuration, formatNumber } from '../../game/config';

const WALLPAPER_URL = '/src/assets/images/android_wallpaper_1797633740216.jpg';
const APP_ICON_URL = '/src/assets/images/clash_app_icon_1797633741836.jpg';

const AZ_WEEKDAYS = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə'];
const AZ_MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];

const WALLPAPER_OPTIONS: Array<{
  id: AndroidWallpaper;
  label: string;
  previewClass: string;
  bgClass: string;
}> = [
  {
    id: 'emerald',
    label: 'Zümrüd',
    previewClass: 'bg-gradient-to-br from-emerald-500 via-teal-700 to-slate-900',
    bgClass: 'bg-gradient-to-b from-slate-800 via-slate-900 to-emerald-950',
  },
  {
    id: 'baku_sunset',
    label: 'Bakı qürubu',
    previewClass: 'bg-gradient-to-br from-orange-400 via-rose-600 to-indigo-950',
    bgClass: 'bg-gradient-to-br from-orange-500 via-rose-700 to-indigo-950',
  },
  {
    id: 'midnight',
    label: 'Gecə',
    previewClass: 'bg-gradient-to-br from-sky-600 via-indigo-800 to-slate-950',
    bgClass: 'bg-gradient-to-b from-indigo-950 via-slate-900 to-sky-950',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    previewClass: 'bg-gradient-to-br from-zinc-600 via-neutral-800 to-black',
    bgClass: 'bg-gradient-to-br from-zinc-800 via-neutral-950 to-black',
  },
  {
    id: 'amber_gold',
    label: 'Kəhrəba',
    previewClass: 'bg-gradient-to-br from-amber-300 via-amber-600 to-stone-950',
    bgClass: 'bg-gradient-to-br from-amber-600 via-orange-800 to-stone-950',
  },
];

const ACCENT_OPTIONS: Array<{
  id: AndroidAccentTheme;
  label: string;
  swatchClass: string;
  textClass: string;
  badgeClass: string;
  ringClass: string;
  sliderClass: string;
}> = [
  {
    id: 'amber',
    label: 'Kəhrəba',
    swatchClass: 'bg-amber-400',
    textClass: 'text-amber-300',
    badgeClass: 'bg-amber-400 text-neutral-950',
    ringClass: 'ring-amber-300/60',
    sliderClass: 'accent-amber-400',
  },
  {
    id: 'emerald',
    label: 'Zümrüd',
    swatchClass: 'bg-emerald-400',
    textClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-400 text-neutral-950',
    ringClass: 'ring-emerald-300/60',
    sliderClass: 'accent-emerald-400',
  },
  {
    id: 'sky',
    label: 'Səma',
    swatchClass: 'bg-sky-400',
    textClass: 'text-sky-300',
    badgeClass: 'bg-sky-400 text-neutral-950',
    ringClass: 'ring-sky-300/60',
    sliderClass: 'accent-sky-400',
  },
  {
    id: 'rose',
    label: 'Qızılgül',
    swatchClass: 'bg-rose-400',
    textClass: 'text-rose-300',
    badgeClass: 'bg-rose-400 text-neutral-950',
    ringClass: 'ring-rose-300/60',
    sliderClass: 'accent-rose-400',
  },
  {
    id: 'violet',
    label: 'Bənövşə',
    swatchClass: 'bg-violet-400',
    textClass: 'text-violet-300',
    badgeClass: 'bg-violet-400 text-neutral-950',
    ringClass: 'ring-violet-300/60',
    sliderClass: 'accent-violet-400',
  },
];

interface AndroidShellProps {
  screen: AndroidScreen;
  onScreenChange: (screen: AndroidScreen) => void;
  gameRunning: boolean;
  onLaunchGame: () => void;
  onLaunchAction?: (action: 'village' | 'army' | 'lab' | 'raid') => void;
  onLaunchClan: () => void;
  onCloseGame: () => void;
  onBackPress: () => void;
  muted: boolean;
  onToggleMute: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  lightingMode: LightingMode;
  onCycleLighting: () => void;
  isNight: boolean;
  brightness: number;
  onBrightnessChange: (value: number) => void;
  wallpaper: AndroidWallpaper;
  onWallpaperChange: (wallpaper: AndroidWallpaper) => void;
  accentTheme: AndroidAccentTheme;
  onAccentThemeChange: (accent: AndroidAccentTheme) => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  batteryPct: number;
  lastSavedAt: number;
  onResetSave: () => void;
  onExportSave: () => void;
  onImportSave: (raw: string) => void;
  activityLog: ActivityLogEntry[];
  onClearActivity: () => void;
  notification: AndroidNotification | null;
  onDismissNotification: () => void;
  onNotificationClick: (notif: AndroidNotification) => void;
  snapshot: {
    thLevel: number;
    gold: number;
    elixir: number;
    darkElixir: number;
    gems: number;
    trophies: number;
    armyReady: number;
    armyUsed: number;
    armyCap: number;
    pendingLoot: number;
    buildersBusy: number;
    buildersTotal: number;
    activeBuilders: Array<{ id: string; name: string; targetLevel: number; endsAt: number }>;
    activeResearch: { name: string; targetLevel: number; startedAt: number; endsAt: number } | null;
    trainingCount: number;
    trainingEndsAt: number | null;
    resourceBoostEndsAt: number | null;
  };
  clanContent: ReactNode;
  children: ReactNode;
}

export function AndroidShell({
  screen,
  onScreenChange,
  gameRunning,
  onLaunchGame,
  onLaunchAction,
  onLaunchClan,
  onCloseGame,
  onBackPress,
  muted,
  onToggleMute,
  musicEnabled,
  onToggleMusic,
  lightingMode,
  onCycleLighting,
  isNight,
  brightness,
  onBrightnessChange,
  wallpaper,
  onWallpaperChange,
  accentTheme,
  onAccentThemeChange,
  showGrid,
  onToggleGrid,
  batteryPct,
  lastSavedAt,
  onResetSave,
  onExportSave,
  onImportSave,
  activityLog,
  onClearActivity,
  notification,
  onDismissNotification,
  onNotificationClick,
  snapshot,
  clanContent,
  children,
}: AndroidShellProps) {
  const [now, setNow] = useState(() => new Date());
  const [shadeOpen, setShadeOpen] = useState(false);
  const [feedOpen, setFeedOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [wallpaperFailed, setWallpaperFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const dateLabel = `${AZ_WEEKDAYS[now.getDay()]}, ${now.getDate()} ${AZ_MONTHS[now.getMonth()]}`;

  const savedDate = new Date(lastSavedAt);
  const savedLabel = `${String(savedDate.getHours()).padStart(2, '0')}:${String(savedDate.getMinutes()).padStart(2, '0')}`;

  const lightingLabel =
    lightingMode === 'auto' ? `Avto (${isNight ? 'Gecə' : 'Gündüz'})` : lightingMode === 'night' ? 'Gecə' : 'Gündüz';
  const activeWallpaper = WALLPAPER_OPTIONS.find((w) => w.id === wallpaper) ?? WALLPAPER_OPTIONS[0];
  const activeAccent = ACCENT_OPTIONS.find((a) => a.id === accentTheme) ?? ACCENT_OPTIONS[0];

  const handleBack = () => {
    if (feedOpen) {
      setFeedOpen(false);
      return;
    }
    if (shadeOpen) {
      setShadeOpen(false);
      setConfirmReset(false);
      return;
    }
    if (screen === 'recents') {
      onScreenChange(gameRunning ? 'game' : 'home');
      return;
    }
    if (screen === 'clan') {
      onScreenChange('home');
      return;
    }
    if (screen === 'game') {
      onBackPress();
    }
  };

  const renderActivityIcon = (kind: ActivityLogEntry['kind']) => {
    switch (kind) {
      case 'build':
        return <Hammer className="w-3.5 h-3.5 text-amber-300" />;
      case 'raid':
        return <Swords className="w-3.5 h-3.5 text-rose-300" />;
      case 'loot':
        return <Coins className="w-3.5 h-3.5 text-amber-300" />;
      case 'war':
        return <Shield className="w-3.5 h-3.5 text-sky-300" />;
      case 'magic':
        return <Sparkles className="w-3.5 h-3.5 text-fuchsia-300" />;
      case 'layout':
        return <Layers className="w-3.5 h-3.5 text-emerald-300" />;
      default:
        return <Activity className="w-3.5 h-3.5 text-neutral-300" />;
    }
  };

  const formatEntryTime = (ts: number) => {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div
      className="relative flex flex-col h-screen w-screen overflow-hidden bg-neutral-950 text-white"
      style={{ filter: `brightness(${brightness})` }}
    >
      {/* Slim Android Status Bar */}
      <header className="relative z-50 flex items-center justify-between h-8 px-4 bg-neutral-950/92 border-b border-white/10 text-xs font-medium shrink-0">
        <div className="flex items-center gap-3 tabular-nums">
          <span className="font-semibold text-white">{hours}:{minutes}</span>
          <span className="hidden sm:inline text-neutral-400">{dateLabel}</span>
          {screen === 'game' && (
            <>
              <span className="text-neutral-600" aria-hidden="true">·</span>
              <span className={`${activeAccent.textClass} font-medium truncate max-w-[140px]`}>Clash of Clans</span>
            </>
          )}
          {screen === 'clan' && (
            <>
              <span className="text-neutral-600" aria-hidden="true">·</span>
              <span className="text-sky-300 font-medium truncate max-w-[140px]">Klan və Reytinq</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setShadeOpen(false);
              setFeedOpen((v) => !v);
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              feedOpen ? 'text-amber-300 bg-white/10' : 'text-neutral-300'
            }`}
            aria-expanded={feedOpen}
            aria-label="Kənd hadisələri lenti"
            title="Canlı hadisə lenti"
          >
            <Activity className="w-3.5 h-3.5" />
            <span className="hidden sm:inline tabular-nums">{activityLog.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFeedOpen(false);
              setShadeOpen((v) => !v);
              setConfirmReset(false);
            }}
            className="flex items-center gap-2.5 px-2 py-1 -mr-2 rounded hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-expanded={shadeOpen}
            aria-label="Sürətli tənzimləmələri aç"
          >
            {musicEnabled && !muted && <Music className="w-3.5 h-3.5 text-amber-300" />}
            {isNight ? (
              <Moon className="w-3.5 h-3.5 text-indigo-300" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-300" />
            )}
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-neutral-200" />
            )}
            <Wifi className="w-3.5 h-3.5 text-neutral-200" />
            <span className="flex items-center gap-1 tabular-nums text-neutral-200">
              {batteryPct >= 80 ? (
                <BatteryCharging className="w-4 h-4 text-emerald-400" />
              ) : (
                <BatteryFull className="w-4 h-4 text-neutral-200" />
              )}
              {batteryPct}%
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform ${shadeOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </header>

      {/* Live Android Heads-Up Notification Banner */}
      {notification && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[70] w-[min(420px,calc(100vw-24px))] animate-pop-in">
          <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-neutral-900/95 backdrop-blur-md border border-amber-400/40 shadow-2xl">
            <button
              type="button"
              onClick={() => onNotificationClick(notification)}
              className="flex items-start gap-3 flex-1 text-left cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/35 flex items-center justify-center shrink-0 mt-0.5">
                <Bell className="w-4 h-4 text-amber-300" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white">{notification.title}</div>
                <div className="text-xs text-neutral-300 truncate">{notification.body}</div>
              </div>
            </button>
            <button
              type="button"
              onClick={onDismissNotification}
              className="p-1 rounded hover:bg-white/10 text-neutral-400 hover:text-white cursor-pointer"
              aria-label="Bildirişi bağla"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Pull-down Quick Settings Shade */}
      {shadeOpen && (
        <div className="fixed inset-0 z-40" onClick={() => { setShadeOpen(false); setConfirmReset(false); }}>
          <div
            className="absolute top-8 right-3 sm:right-4 w-[min(370px,calc(100vw-24px))] max-h-[82vh] overflow-y-auto thin-scroll bg-neutral-900/95 backdrop-blur-md border border-white/15 rounded-2xl p-4 shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-display text-sm font-bold text-white">Sürətli Tənzimləmələr</h2>
                <p className="text-xs text-neutral-400">Son yaddaş: {savedLabel} · Avtomatik</p>
              </div>
              <button
                type="button"
                onClick={() => { setShadeOpen(false); setConfirmReset(false); }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 cursor-pointer"
                aria-label="Bağla"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              <button
                type="button"
                onClick={onToggleMute}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  !muted
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-100'
                    : 'bg-neutral-800/80 border-white/10 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                {muted ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0" />}
                <span className="text-xs font-semibold whitespace-nowrap">{muted ? 'Səs bağlıdır' : 'Səs açıqdır'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleMusic}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  musicEnabled
                    ? 'bg-amber-500/20 border-amber-400/40 text-amber-100'
                    : 'bg-neutral-800/80 border-white/10 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <Music className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold whitespace-nowrap">
                  {musicEnabled ? 'Musiqi açıq' : 'Musiqi bağlı'}
                </span>
              </button>

              <button
                type="button"
                onClick={onCycleLighting}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  isNight
                    ? 'bg-indigo-500/20 border-indigo-400/40 text-indigo-100'
                    : 'bg-sky-500/15 border-sky-400/35 text-sky-100'
                }`}
              >
                {isNight ? <Moon className="w-4 h-4 shrink-0" /> : <Sun className="w-4 h-4 shrink-0" />}
                <span className="text-xs font-semibold truncate">{lightingLabel}</span>
              </button>

              <button
                type="button"
                onClick={onToggleGrid}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  showGrid
                    ? 'bg-amber-500/20 border-amber-400/40 text-amber-100'
                    : 'bg-neutral-800/80 border-white/10 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <Grid3x3 className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold whitespace-nowrap">{showGrid ? 'Tor görünür' : 'Tor gizlidir'}</span>
              </button>
            </div>

            {/* Brightness Control */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs text-neutral-300 mb-1.5">
                <span className="flex items-center gap-1.5 font-medium">
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                  Ekran parlaqlığı
                </span>
                <span className="tabular-nums text-neutral-400">{Math.round(brightness * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.05}
                value={brightness}
                onChange={(e) => onBrightnessChange(Number(e.target.value))}
                className={`w-full ${activeAccent.sliderClass} cursor-pointer`}
                aria-label="Ekran parlaqlığı"
              />
            </div>

            {/* Wallpaper & Accent Theme Customization */}
            <div className="pt-3 border-t border-white/10 space-y-3 mb-3">
              <div>
                <div className="text-[11px] font-semibold text-neutral-400 mb-2">Divar kağızı</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {WALLPAPER_OPTIONS.map((opt) => {
                    const active = wallpaper === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onWallpaperChange(opt.id)}
                        className={`flex flex-col items-center gap-1 p-1 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? `border-white bg-white/10 ring-1 ${activeAccent.ringClass}`
                            : 'border-white/10 hover:border-white/25 bg-neutral-800/40'
                        }`}
                        title={opt.label}
                      >
                        <div className={`w-full h-7 rounded-lg ${opt.previewClass}`} />
                        <span className="text-[9px] font-semibold text-neutral-200 truncate max-w-full leading-none">
                          {opt.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-neutral-400 mb-2">Rəng teması</div>
                <div className="flex items-center gap-2">
                  {ACCENT_OPTIONS.map((opt) => {
                    const active = accentTheme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onAccentThemeChange(opt.id)}
                        className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'border-white bg-white/10'
                            : 'border-white/10 hover:border-white/25 bg-neutral-800/40'
                        }`}
                        title={opt.label}
                        aria-label={`Tema: ${opt.label}`}
                      >
                        <span className={`w-4 h-4 rounded-full ${opt.swatchClass} ${active ? 'ring-2 ring-white' : ''}`} />
                        <span className="text-[9px] font-semibold text-neutral-200 leading-none">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Save Backup Export / Import */}
            <div className="pt-3 border-t border-white/10 space-y-2 mb-3">
              <div className="text-[11px] font-semibold text-neutral-400">Yaddaş Ehtiyat Nüsxəsi</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onExportSave}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-100 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Yedəklə
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-100 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Bərpa et
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        onImportSave(reader.result);
                        setShadeOpen(false);
                      }
                    };
                    reader.readAsText(file);
                    e.target.value = '';
                  }}
                />
              </div>
            </div>

            {/* Reset Save */}
            <div className="pt-3 border-t border-white/10">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-neutral-200 hover:text-rose-200 border border-white/10 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Kəndi sıfırla
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetSave();
                      setConfirmReset(false);
                      setShadeOpen(false);
                    }}
                    className="flex-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Bəli, sıfırla
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Ləğv et
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Village Activity Feed Panel */}
      {feedOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setFeedOpen(false)}>
          <div
            className="absolute top-8 right-3 sm:right-14 w-[min(360px,calc(100vw-24px))] max-h-[70vh] flex flex-col bg-neutral-900/95 backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-300" />
                <h2 className="font-display text-sm font-bold text-white">Canlı Kənd Lenti</h2>
              </div>
              <div className="flex items-center gap-1">
                {activityLog.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearActivity}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-rose-300 cursor-pointer"
                    aria-label="Lenti təmizlə"
                    title="Təmizlə"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFeedOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 cursor-pointer"
                  aria-label="Bağla"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto thin-scroll p-3 space-y-2">
              {activityLog.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-400">
                  Hələlik qeydə alınmış hadisə yoxdur.
                </div>
              ) : (
                activityLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start gap-2.5 rounded-xl bg-neutral-800/75 border border-white/10 px-3 py-2.5"
                  >
                    <div className="w-7 h-7 rounded-lg bg-neutral-900 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      {renderActivityIcon(entry.kind)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate">{entry.title}</span>
                        <span className="text-[10px] text-neutral-500 tabular-nums shrink-0">
                          {formatEntryTime(entry.createdAt)}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-300 leading-snug mt-0.5">{entry.detail}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="relative flex-1 min-h-0 overflow-hidden">
        {screen === 'home' && (
          <div className="relative flex flex-col items-center justify-between h-full w-full p-4 sm:p-8 overflow-y-auto thin-scroll">
            {wallpaper === 'emerald' && !wallpaperFailed ? (
              <img
                src={WALLPAPER_URL}
                alt="Android fon şəkli"
                referrerPolicy="no-referrer"
                onError={() => setWallpaperFailed(true)}
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                  isNight ? 'brightness-75 saturate-90' : 'brightness-105'
                }`}
              />
            ) : (
              <div
                className={`absolute inset-0 transition-all duration-700 ${activeWallpaper.bgClass} ${
                  isNight ? 'brightness-75' : 'brightness-105'
                }`}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/55" />

            <div className="relative z-10 flex flex-col items-center text-center mt-2 sm:mt-4 w-full max-w-2xl">
              <div className="font-display text-5xl sm:text-7xl font-bold tracking-tight text-white tabular-nums drop-shadow-lg">
                {hours}:{minutes}
              </div>
              <div className="mt-0.5 text-xs sm:text-sm font-medium text-white/90 drop-shadow">
                {dateLabel}
              </div>

              {/* Live Android Home Widgets Grid */}
              <div className="mt-4 w-full grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
                {/* Widget 1: Resources & Army Status */}
                <div className="rounded-2xl bg-neutral-950/60 backdrop-blur-md border border-white/15 p-3.5 shadow-xl flex flex-col justify-between gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => (onLaunchAction ? onLaunchAction('village') : onLaunchGame())}
                      className="flex items-center gap-2 text-xs font-bold text-white hover:text-amber-300 transition-colors cursor-pointer"
                    >
                      <Shield className={`w-4 h-4 ${activeAccent.textClass}`} />
                      <span>Kənd Vidceti · TH {snapshot.thLevel}</span>
                    </button>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 tabular-nums">
                      <Trophy className="w-3 h-3" />
                      {snapshot.trophies}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-[11px] tabular-nums">
                    <div className="rounded-xl bg-white/6 border border-white/8 px-2 py-1.5">
                      <div className="flex items-center gap-1 text-amber-300 font-bold">
                        <Coins className="w-3 h-3 shrink-0" />
                        <span className="truncate">{formatNumber(snapshot.gold)}</span>
                      </div>
                      <div className="text-[10px] text-white/55">Qızıl</div>
                    </div>
                    <div className="rounded-xl bg-white/6 border border-white/8 px-2 py-1.5">
                      <div className="flex items-center gap-1 text-fuchsia-300 font-bold">
                        <Droplet className="w-3 h-3 shrink-0" />
                        <span className="truncate">{formatNumber(snapshot.elixir)}</span>
                      </div>
                      <div className="text-[10px] text-white/55">Eliksir</div>
                    </div>
                    <div className="rounded-xl bg-white/6 border border-white/8 px-2 py-1.5">
                      <div className="flex items-center gap-1 text-purple-300 font-bold">
                        <Flame className="w-3 h-3 shrink-0" />
                        <span className="truncate">{formatNumber(snapshot.darkElixir)}</span>
                      </div>
                      <div className="text-[10px] text-white/55">Qara</div>
                    </div>
                    <div className="rounded-xl bg-white/6 border border-white/8 px-2 py-1.5">
                      <div className="flex items-center gap-1 text-emerald-300 font-bold">
                        <Gem className="w-3 h-3 shrink-0" />
                        <span className="truncate">{formatNumber(snapshot.gems)}</span>
                      </div>
                      <div className="text-[10px] text-white/55">Daş</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10 text-[11px] tabular-nums">
                    <button
                      type="button"
                      onClick={() => (onLaunchAction ? onLaunchAction('army') : onLaunchGame())}
                      className="inline-flex items-center gap-1.5 text-white/85 hover:text-amber-300 font-semibold cursor-pointer"
                    >
                      <Swords className="w-3.5 h-3.5 text-emerald-300" />
                      Ordu: {snapshot.armyUsed}/{snapshot.armyCap}
                    </button>
                    <button
                      type="button"
                      onClick={() => (onLaunchAction ? onLaunchAction('raid') : onLaunchGame())}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-transform active:scale-95 ${activeAccent.badgeClass}`}
                    >
                      Hücum et
                    </button>
                  </div>
                </div>

                {/* Widget 2: Live Builders, Lab & Training Timers */}
                {(() => {
                  const nowMs = now.getTime();
                  const buildersFree = Math.max(0, snapshot.buildersTotal - snapshot.buildersBusy);
                  const primaryBuilder = snapshot.activeBuilders.find((b) => b.endsAt > nowMs) ?? null;
                  const builderRemSec = primaryBuilder ? Math.max(0, (primaryBuilder.endsAt - nowMs) / 1000) : 0;
                  const researchActive = snapshot.activeResearch && snapshot.activeResearch.endsAt > nowMs ? snapshot.activeResearch : null;
                  const researchRemSec = researchActive ? Math.max(0, (researchActive.endsAt - nowMs) / 1000) : 0;
                  const researchTotalSec = researchActive ? Math.max(1, (researchActive.endsAt - researchActive.startedAt) / 1000) : 1;
                  const researchPct = researchActive
                    ? Math.min(100, Math.max(0, ((researchTotalSec - researchRemSec) / researchTotalSec) * 100))
                    : 0;
                  const trainingRemSec =
                    snapshot.trainingEndsAt && snapshot.trainingEndsAt > nowMs
                      ? Math.max(0, (snapshot.trainingEndsAt - nowMs) / 1000)
                      : 0;
                  const boostRemSec =
                    snapshot.resourceBoostEndsAt && snapshot.resourceBoostEndsAt > nowMs
                      ? Math.max(0, (snapshot.resourceBoostEndsAt - nowMs) / 1000)
                      : 0;

                  return (
                    <div className="rounded-2xl bg-neutral-950/60 backdrop-blur-md border border-white/15 p-3.5 shadow-xl flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                          <Clock className={`w-4 h-4 ${activeAccent.textClass}`} />
                          Canlı Taymerlər
                        </span>
                        <span className="text-[11px] font-semibold text-white/75 tabular-nums">
                          İnşaatçı: {buildersFree}/{snapshot.buildersTotal} boş
                        </span>
                      </div>

                      <div className="space-y-1.5 text-[11px] tabular-nums">
                        <button
                          type="button"
                          onClick={() => (onLaunchAction ? onLaunchAction('village') : onLaunchGame())}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/6 hover:bg-white/10 border border-white/8 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5 text-white/85 truncate">
                            <Hammer className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span className="truncate">
                              {primaryBuilder
                                ? `${primaryBuilder.name} Sv.${primaryBuilder.targetLevel}${
                                    snapshot.activeBuilders.length > 1 ? ` (+${snapshot.activeBuilders.length - 1})` : ''
                                  }`
                                : 'Bütün inşaatçılar boşdur'}
                            </span>
                          </span>
                          <span className={`font-bold shrink-0 ${primaryBuilder ? 'text-amber-300' : 'text-emerald-300'}`}>
                            {primaryBuilder ? formatDuration(builderRemSec) : 'Hazır'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => (onLaunchAction ? onLaunchAction('lab') : onLaunchGame())}
                          className="w-full px-2.5 py-1.5 rounded-xl bg-white/6 hover:bg-white/10 border border-white/8 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-white/85 truncate">
                              <Microscope className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                              <span className="truncate">
                                {researchActive
                                  ? `${researchActive.name} → Sv.${researchActive.targetLevel}`
                                  : 'Laboratoriya boşdur'}
                              </span>
                            </span>
                            <span className={`font-bold shrink-0 ${researchActive ? 'text-sky-300' : 'text-white/55'}`}>
                              {researchActive ? formatDuration(researchRemSec) : 'Tədqiq et'}
                            </span>
                          </div>
                          {researchActive && (
                            <div className="h-1 rounded-full bg-white/10 overflow-hidden mt-1">
                              <div
                                className="h-full bg-gradient-to-r from-sky-400 to-fuchsia-400 transition-all duration-300"
                                style={{ width: `${researchPct}%` }}
                              />
                            </div>
                          )}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => (onLaunchAction ? onLaunchAction('army') : onLaunchGame())}
                            className="flex-1 flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/6 hover:bg-white/10 border border-white/8 transition-colors cursor-pointer min-w-0"
                          >
                            <span className="flex items-center gap-1 text-white/85 truncate">
                              <Swords className="w-3 h-3 text-fuchsia-300 shrink-0" />
                              <span className="truncate">
                                {trainingRemSec > 0 ? `Təlim (${snapshot.trainingCount})` : 'Təlim növbəsi'}
                              </span>
                            </span>
                            <span className={`font-bold shrink-0 ${trainingRemSec > 0 ? 'text-fuchsia-300' : 'text-white/55'}`}>
                              {trainingRemSec > 0 ? formatDuration(trainingRemSec) : 'Boş'}
                            </span>
                          </button>

                          {boostRemSec > 0 && (
                            <button
                              type="button"
                              onClick={() => (onLaunchAction ? onLaunchAction('village') : onLaunchGame())}
                              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 font-bold shrink-0 cursor-pointer"
                              title="Resurs 2× sürətləndirmə"
                            >
                              <TrendingUp className="w-3 h-3" />
                              {formatDuration(boostRemSec)}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="relative z-10 flex flex-col items-center my-auto pt-3">
              <div className="flex items-start justify-center gap-8 sm:gap-12">
                <button
                  type="button"
                  onClick={onLaunchGame}
                  className="group flex flex-col items-center gap-2.5 cursor-pointer"
                >
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-[24px] overflow-hidden shadow-2xl ring-2 ring-white/25 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 bg-amber-950 flex items-center justify-center">
                    {!iconFailed ? (
                      <img
                        src={APP_ICON_URL}
                        alt="Clash of Clans"
                        referrerPolicy="no-referrer"
                        onError={() => setIconFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Shield className="w-10 h-10 text-amber-300" />
                    )}
                    {snapshot.pendingLoot > 0 && (
                      <span
                        className={`absolute top-1.5 right-1.5 min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center shadow ${activeAccent.badgeClass}`}
                      >
                        !
                      </span>
                    )}
                  </div>
                  <span className="font-display text-sm sm:text-base font-bold text-white drop-shadow">
                    Clash of Clans
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onLaunchClan}
                  className="group flex flex-col items-center gap-2.5 cursor-pointer"
                >
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-[24px] overflow-hidden shadow-2xl ring-2 ring-sky-300/35 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 bg-gradient-to-br from-sky-500 via-indigo-600 to-slate-900 flex items-center justify-center">
                    <MessageSquare className="w-9 h-9 sm:w-11 sm:h-11 text-white drop-shadow-md" />
                    <span className="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-amber-400 text-neutral-950 flex items-center justify-center shadow">
                      <Shield className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <span className="font-display text-sm sm:text-base font-bold text-white drop-shadow">
                    Klan
                  </span>
                </button>
              </div>
              <p className="mt-2.5 text-xs text-white/80 drop-shadow text-center">
                {snapshot.pendingLoot > 0
                  ? `${formatNumber(snapshot.pendingLoot)} yığılmamış resurs gözləyir`
                  : 'Oyunu, vidcetləri və ya Klan Söhbətini açmaq üçün toxun'}
              </p>
            </div>

            <div className="relative z-10 text-xs text-white/70">
              Yüngül Android Emulator · Clash of Clans və Klan
            </div>
          </div>
        )}

        {screen === 'recents' && (
          <div className="relative flex flex-col items-center justify-center h-full w-full p-6 overflow-hidden">
            {wallpaper === 'emerald' && !wallpaperFailed ? (
              <img
                src={WALLPAPER_URL}
                alt="Android fon şəkli"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover scale-105 blur-md opacity-55"
              />
            ) : (
              <div className={`absolute inset-0 scale-105 blur-sm opacity-75 ${activeWallpaper.bgClass}`} />
            )}
            <div className="absolute inset-0 bg-black/55" />

            <div className="relative z-10 flex flex-col items-center w-full max-w-md animate-pop-in">
              <h2 className="font-display text-lg font-bold text-white mb-5">Son tətbiqlər</h2>

              {gameRunning ? (
                <div className="w-full rounded-2xl overflow-hidden bg-neutral-900 border border-white/15 shadow-2xl">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-800/90 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <img src={APP_ICON_URL} alt="" referrerPolicy="no-referrer" className="w-6 h-6 rounded-md object-cover" />
                      <span className="text-sm font-semibold text-white">Clash of Clans</span>
                    </div>
                    <button
                      type="button"
                      onClick={onCloseGame}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Bağla
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onLaunchGame}
                    className="w-full text-left p-5 bg-gradient-to-br from-emerald-900/90 via-emerald-950 to-neutral-900 hover:brightness-110 transition-all cursor-pointer"
                  >
                    <div className="text-xs text-emerald-300 font-medium mb-1">Davam etmək üçün toxun</div>
                    <div className="font-display text-xl font-bold text-white mb-4">
                      Town Hall — Səviyyə {snapshot.thLevel}
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
                      <div>
                        <div className="text-neutral-400">Qızıl</div>
                        <div className="font-bold text-amber-300 text-sm">{formatNumber(snapshot.gold)}</div>
                      </div>
                      <div>
                        <div className="text-neutral-400">Eliksir</div>
                        <div className="font-bold text-fuchsia-300 text-sm">{formatNumber(snapshot.elixir)}</div>
                      </div>
                      <div>
                        <div className="text-neutral-400">Kubok</div>
                        <div className="font-bold text-sky-300 text-sm">{snapshot.trophies}</div>
                      </div>
                    </div>
                  </button>
                </div>
              ) : (
                <div className="w-full rounded-2xl bg-neutral-900/80 border border-white/10 p-8 text-center">
                  <p className="text-sm text-neutral-300 mb-4">Açıq tətbiq yoxdur.</p>
                  <button
                    type="button"
                    onClick={onLaunchGame}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-sm font-bold cursor-pointer"
                  >
                    Clash of Clans aç
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {screen === 'clan' && (
          <div className="h-full w-full">
            {clanContent}
          </div>
        )}

        <div className={`h-full w-full ${screen === 'game' ? 'block' : 'hidden'}`}>
          {children}
        </div>
      </main>

      {/* Slim Android Navigation Bar */}
      <nav
        className="relative z-50 flex items-center justify-around h-10 bg-neutral-950/95 border-t border-white/10 shrink-0"
        aria-label="Android naviqasiya paneli"
      >
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center justify-center w-16 h-8 rounded-full hover:bg-white/10 active:scale-95 transition-all text-neutral-300 hover:text-white cursor-pointer"
          aria-label="Geri"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            setShadeOpen(false);
            onScreenChange('home');
          }}
          className="flex items-center justify-center w-16 h-8 rounded-full hover:bg-white/10 active:scale-95 transition-all text-neutral-300 hover:text-white cursor-pointer"
          aria-label="Ana ekran"
        >
          <Circle className="w-4 h-4 fill-current" />
        </button>

        <button
          type="button"
          onClick={() => {
            setShadeOpen(false);
            onScreenChange(screen === 'recents' ? (gameRunning ? 'game' : 'home') : 'recents');
          }}
          className="flex items-center justify-center w-16 h-8 rounded-full hover:bg-white/10 active:scale-95 transition-all text-neutral-300 hover:text-white cursor-pointer"
          aria-label="Son tətbiqlər"
        >
          <Square className="w-3.5 h-3.5" />
        </button>
      </nav>
    </div>
  );
}
