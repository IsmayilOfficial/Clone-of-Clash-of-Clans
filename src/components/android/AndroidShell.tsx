import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Activity,
  BatteryCharging,
  BatteryFull,
  Bell,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronLeft,
  Circle,
  Coins,
  Download,
  Grid3x3,
  Hammer,
  Images,
  Layers,
  Lock,
  MessageSquare,
  Moon,
  Music,
  RotateCcw,
  Shield,
  Sparkles,
  Square,
  Sun,
  Swords,
  Trash2,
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
  HomeWidgetSettings,
  LightingMode,
  NotificationHistoryItem,
  NotificationTone,
} from '../../game/types';
import { formatNumber } from '../../game/config';
import { HomeWidgetsGrid, WidgetCustomizerModal, type HomeSnapshot } from './HomeWidgets';
import { LockScreen, type LockScreenTimerItem } from './LockScreen';

const NOTIFICATION_TONE_OPTIONS: Array<{ id: NotificationTone; label: string }> = [
  { id: 'chime', label: 'Melodiya' },
  { id: 'bell', label: 'Zəng' },
  { id: 'crystal', label: 'Kristal' },
  { id: 'radar', label: 'Radar' },
  { id: 'silent', label: 'Səssiz' },
];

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
  tintSurfaceClass: string;
}> = [
  {
    id: 'amber',
    label: 'Kəhrəba',
    swatchClass: 'bg-amber-400',
    textClass: 'text-amber-300',
    badgeClass: 'bg-amber-400 text-neutral-950',
    ringClass: 'ring-amber-300/60',
    sliderClass: 'accent-amber-400',
    tintSurfaceClass: 'bg-amber-950/62 border-amber-400/28',
  },
  {
    id: 'emerald',
    label: 'Zümrüd',
    swatchClass: 'bg-emerald-400',
    textClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-400 text-neutral-950',
    ringClass: 'ring-emerald-300/60',
    sliderClass: 'accent-emerald-400',
    tintSurfaceClass: 'bg-emerald-950/62 border-emerald-400/28',
  },
  {
    id: 'sky',
    label: 'Səma',
    swatchClass: 'bg-sky-400',
    textClass: 'text-sky-300',
    badgeClass: 'bg-sky-400 text-neutral-950',
    ringClass: 'ring-sky-300/60',
    sliderClass: 'accent-sky-400',
    tintSurfaceClass: 'bg-sky-950/62 border-sky-400/28',
  },
  {
    id: 'rose',
    label: 'Qızılgül',
    swatchClass: 'bg-rose-400',
    textClass: 'text-rose-300',
    badgeClass: 'bg-rose-400 text-neutral-950',
    ringClass: 'ring-rose-300/60',
    sliderClass: 'accent-rose-400',
    tintSurfaceClass: 'bg-rose-950/62 border-rose-400/28',
  },
  {
    id: 'violet',
    label: 'Bənövşə',
    swatchClass: 'bg-violet-400',
    textClass: 'text-violet-300',
    badgeClass: 'bg-violet-400 text-neutral-950',
    ringClass: 'ring-violet-300/60',
    sliderClass: 'accent-violet-400',
    tintSurfaceClass: 'bg-violet-950/62 border-violet-400/28',
  },
];

interface AndroidShellProps {
  screen: AndroidScreen;
  onScreenChange: (screen: AndroidScreen) => void;
  gameRunning: boolean;
  builderBaseRunning: boolean;
  clanRunning: boolean;
  onLaunchGame: () => void;
  onLaunchAction?: (action: 'village' | 'army' | 'lab' | 'raid') => void;
  onLaunchClan: () => void;
  onCloseGame: () => void;
  onCloseBuilderBase: () => void;
  onCloseClan: () => void;
  onCloseAllApps: () => void;
  builderBaseSnapshot: {
    bhLevel: number;
    builderGold: number;
    builderElixir: number;
    trophiesBB: number;
  };
  clanSnapshot: {
    messageCount: number;
    lastMessage: string;
  };
  galleryRunning: boolean;
  onLaunchGallery: () => void;
  onCloseGallery: () => void;
  galleryCount: number;
  wikiRunning: boolean;
  onLaunchWiki: () => void;
  onCloseWiki: () => void;
  profileRunning?: boolean;
  onLaunchProfile?: () => void;
  onCloseProfile?: () => void;
  unclaimedLeagueRewardsCount?: number;
  onBackPress: () => void;
  muted: boolean;
  onToggleMute: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  lightingMode: LightingMode;
  onCycleLighting: () => void;
  isNight: boolean;
  nightFilter: boolean;
  onToggleNightFilter: () => void;
  nightFilterIntensity: number;
  onNightFilterIntensityChange: (value: number) => void;
  pinLockEnabled: boolean;
  onTogglePinLock: () => void;
  pinCode: string;
  onPinCodeChange: (pin: string) => void;
  lockScreenTimers?: LockScreenTimerItem[];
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
  snapshot: HomeSnapshot;
  widgetSettings: HomeWidgetSettings;
  onUpdateWidgetSettings: (next: HomeWidgetSettings) => void;
  onResetWidgetSettings: () => void;
  onHarvestResource: (target: 'all' | 'gold' | 'elixir' | 'dark_elixir') => void;
  onFinishBuilderWithGems: (buildingId: string) => void;
  onLaunchBuilderBase: () => void;
  notificationHistory: NotificationHistoryItem[];
  notificationTone: NotificationTone;
  onNotificationToneChange: (tone: NotificationTone) => void;
  onMarkAllNotificationsRead: () => void;
  onClearNotifications: () => void;
  onDeleteNotification: (id: string) => void;
  clanContent: ReactNode;
  builderBaseContent: ReactNode;
  galleryContent: ReactNode;
  wikiContent: ReactNode;
  profileContent?: ReactNode;
  children: ReactNode;
}

export function AndroidShell({
  screen,
  onScreenChange,
  gameRunning,
  builderBaseRunning,
  clanRunning,
  onLaunchGame,
  onLaunchAction,
  onLaunchClan,
  onCloseGame,
  onCloseBuilderBase,
  onCloseClan,
  onCloseAllApps,
  builderBaseSnapshot,
  clanSnapshot,
  galleryRunning,
  onLaunchGallery,
  onCloseGallery,
  galleryCount,
  wikiRunning,
  onLaunchWiki,
  onCloseWiki,
  profileRunning = false,
  onLaunchProfile,
  onCloseProfile,
  unclaimedLeagueRewardsCount = 0,
  onBackPress,
  muted,
  onToggleMute,
  musicEnabled,
  onToggleMusic,
  lightingMode,
  onCycleLighting,
  isNight,
  nightFilter,
  onToggleNightFilter,
  nightFilterIntensity,
  onNightFilterIntensityChange,
  pinLockEnabled,
  onTogglePinLock,
  pinCode,
  onPinCodeChange,
  lockScreenTimers = [],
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
  widgetSettings,
  onUpdateWidgetSettings,
  onResetWidgetSettings,
  onHarvestResource,
  onFinishBuilderWithGems,
  onLaunchBuilderBase,
  notificationHistory,
  notificationTone,
  onNotificationToneChange,
  onMarkAllNotificationsRead,
  onClearNotifications,
  onDeleteNotification,
  clanContent,
  builderBaseContent,
  galleryContent,
  wikiContent,
  profileContent,
  children,
}: AndroidShellProps) {
  const [now, setNow] = useState(() => new Date());
  const [isLocked, setIsLocked] = useState<boolean>(pinLockEnabled);
  const [pinDraft, setPinDraft] = useState<string>(pinCode);
  const [pinSavedMsg, setPinSavedMsg] = useState<string | null>(null);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [feedOpen, setFeedOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [widgetEditorOpen, setWidgetEditorOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [wallpaperFailed, setWallpaperFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const unreadNotifCount = notificationHistory.filter((n) => !n.read).length;

  useEffect(() => {
    setPinDraft(pinCode);
  }, [pinCode]);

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
    if (widgetEditorOpen) {
      setWidgetEditorOpen(false);
      return;
    }
    if (notifOpen) {
      setNotifOpen(false);
      return;
    }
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
    if (screen === 'clan' || screen === 'builder_base' || screen === 'gallery' || screen === 'wiki' || screen === 'profile') {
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
      {nightFilter && (
        <div
          className="fixed inset-0 z-[90] pointer-events-none transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at 50% 45%, rgba(255, 148, 38, ${(nightFilterIntensity * 0.34).toFixed(3)}) 0%, rgba(235, 108, 12, ${(nightFilterIntensity * 0.44).toFixed(3)}) 100%)`,
            mixBlendMode: 'multiply',
          }}
          aria-hidden="true"
        />
      )}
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
          {screen === 'builder_base' && (
            <>
              <span className="text-neutral-600" aria-hidden="true">·</span>
              <span className="text-indigo-300 font-medium truncate max-w-[140px]">Gecə Kəndi</span>
            </>
          )}
          {screen === 'gallery' && (
            <>
              <span className="text-neutral-600" aria-hidden="true">·</span>
              <span className="text-fuchsia-300 font-medium truncate max-w-[140px]">Qalereya</span>
            </>
          )}
          {screen === 'wiki' && (
            <>
              <span className="text-neutral-600" aria-hidden="true">·</span>
              <span className="text-cyan-300 font-medium truncate max-w-[160px]">Taktika &amp; Bələdçi</span>
            </>
          )}
          {screen === 'profile' && (
            <>
              <span className="text-neutral-600" aria-hidden="true">·</span>
              <span className="text-amber-300 font-medium truncate max-w-[160px]">Profil &amp; Kubok Liqası</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {!isLocked && (
            <button
              type="button"
              onClick={() => {
                setShadeOpen(false);
                setFeedOpen(false);
                setNotifOpen(false);
                setWidgetEditorOpen(false);
                setIsLocked(true);
              }}
              className="flex items-center gap-1 px-2 py-1 rounded hover:bg-white/10 transition-colors cursor-pointer text-neutral-300 hover:text-amber-300 whitespace-nowrap shrink-0"
              aria-label="Ekranı kilidlə"
              title="Ekranı kilidlə"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            disabled={isLocked}
            onClick={() => {
              if (isLocked) return;
              setShadeOpen(false);
              setFeedOpen(false);
              setNotifOpen((v) => !v);
            }}
            className={`relative flex items-center gap-1 px-2 py-1 rounded hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 ${
              isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            } ${
              notifOpen ? 'text-amber-300 bg-white/10' : 'text-neutral-300'
            }`}
            aria-expanded={notifOpen}
            aria-label="Bildiriş mərkəzi"
            title="Bildiriş mərkəzi"
          >
            <Bell className="w-3.5 h-3.5" />
            {unreadNotifCount > 0 && (
              <span className="min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
              </span>
            )}
          </button>

          <button
            type="button"
            disabled={isLocked}
            onClick={() => {
              if (isLocked) return;
              setShadeOpen(false);
              setNotifOpen(false);
              setFeedOpen((v) => !v);
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 ${
              isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            } ${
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
            disabled={isLocked}
            onClick={() => {
              if (isLocked) return;
              setFeedOpen(false);
              setNotifOpen(false);
              setShadeOpen((v) => !v);
              setConfirmReset(false);
            }}
            className={`flex items-center gap-2.5 px-2 py-1 -mr-2 rounded hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 ${
              isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            }`}
            aria-expanded={shadeOpen}
            aria-label="Sürətli tənzimləmələri aç"
          >
            {musicEnabled && !muted && <Music className="w-3.5 h-3.5 text-amber-300" />}
            {nightFilter && (
              <span
                className="w-2 h-2 rounded-full bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.9)]"
                title="Gecə filtri aktivdir"
              />
            )}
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
                  muted
                    ? 'bg-rose-500/20 border-rose-400/45 text-rose-100'
                    : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-100'
                }`}
              >
                {muted ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0" />}
                <span className="text-xs font-semibold whitespace-nowrap">{muted ? 'Səssiz rejim' : 'Səs açıqdır'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleNightFilter}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  nightFilter
                    ? 'bg-orange-500/25 border-orange-400/55 text-orange-100'
                    : 'bg-neutral-800/80 border-white/10 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <Moon className={`w-4 h-4 shrink-0 ${nightFilter ? 'text-orange-300' : ''}`} />
                <span className="text-xs font-semibold whitespace-nowrap">
                  {nightFilter ? 'Gecə filtri' : 'Filtr bağlı'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleMusic}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  musicEnabled && !muted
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

              <button
                type="button"
                onClick={() => onNotificationToneChange(notificationTone === 'silent' ? 'chime' : 'silent')}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  notificationTone !== 'silent'
                    ? 'bg-sky-500/18 border-sky-400/40 text-sky-100'
                    : 'bg-neutral-800/80 border-white/10 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <Bell className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold whitespace-nowrap">
                  {notificationTone === 'silent' ? 'Bildiriş səssiz' : 'Bildiriş səsi'}
                </span>
              </button>
            </div>

            {/* Brightness & Night Filter Controls */}
            <div className="space-y-3 mb-4">
              <div>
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

              {nightFilter && (
                <div>
                  <div className="flex items-center justify-between text-xs text-orange-200 mb-1.5">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Moon className="w-3.5 h-3.5 text-orange-300" />
                      Gecə filtri istiliyi
                    </span>
                    <span className="tabular-nums text-orange-300/85">
                      {Math.round(nightFilterIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.15}
                    max={0.75}
                    step={0.05}
                    value={nightFilterIntensity}
                    onChange={(e) => onNightFilterIntensityChange(Number(e.target.value))}
                    className="w-full accent-orange-400 cursor-pointer"
                    aria-label="Gecə filtri istiliyi"
                  />
                </div>
              )}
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

            {/* Lock Screen & PIN Settings */}
            <div className="pt-3 border-t border-white/10 space-y-2.5 mb-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-neutral-400">Kilid Ekranı və PIN</span>
                <button
                  type="button"
                  onClick={() => {
                    setShadeOpen(false);
                    setIsLocked(true);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-[11px] font-bold text-amber-200 cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  İndi kilidlə
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl bg-neutral-800/75 border border-white/10 px-3 py-2">
                <span className="text-xs font-semibold text-neutral-200">PIN ilə açılış</span>
                <button
                  type="button"
                  onClick={onTogglePinLock}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                    pinLockEnabled
                      ? 'bg-emerald-500 text-neutral-950'
                      : 'bg-neutral-700 text-neutral-300'
                  }`}
                >
                  {pinLockEnabled ? 'Aktiv' : 'Sönülü'}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinDraft}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setPinDraft(digits);
                    setPinSavedMsg(null);
                  }}
                  placeholder="4 rəqəmli PIN"
                  className="flex-1 px-3 py-1.5 rounded-xl bg-neutral-950 border border-white/15 text-xs font-bold text-white tracking-widest tabular-nums focus:outline-none focus:border-amber-400"
                  aria-label="4 rəqəmli PIN kodu"
                />
                <button
                  type="button"
                  disabled={pinDraft.length !== 4 || pinDraft === pinCode}
                  onClick={() => {
                    if (pinDraft.length !== 4) return;
                    onPinCodeChange(pinDraft);
                    setPinSavedMsg('Yeniləndi');
                    window.setTimeout(() => setPinSavedMsg(null), 1800);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    pinDraft.length === 4 && pinDraft !== pinCode
                      ? 'bg-sky-500 hover:bg-sky-400 text-neutral-950 cursor-pointer'
                      : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                  }`}
                >
                  {pinSavedMsg ?? 'Saxla'}
                </button>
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

      {/* Notification Center Inbox Panel */}
      {notifOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)}>
          <div
            className="absolute top-8 right-3 sm:right-20 w-[min(370px,calc(100vw-24px))] max-h-[78vh] flex flex-col bg-neutral-900/95 backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-300" />
                <h2 className="font-display text-sm font-bold text-white">Bildiriş Mərkəzi</h2>
                {unreadNotifCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 text-[10px] font-bold tabular-nums">
                    {unreadNotifCount} yeni
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unreadNotifCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllNotificationsRead}
                    className="px-2 py-1 rounded-lg hover:bg-white/10 text-[11px] font-semibold text-amber-300 cursor-pointer"
                  >
                    Oxundu
                  </button>
                )}
                {notificationHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearNotifications}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-rose-300 cursor-pointer"
                    aria-label="Bildirişləri təmizlə"
                    title="Hamısını sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 cursor-pointer"
                  aria-label="Bağla"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Alert Tone Selector */}
            <div className="px-4 py-2.5 border-b border-white/10 bg-neutral-950/45">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-neutral-300">Bildiriş zəngi</span>
                <span className="text-[10px] text-neutral-500">Sınaq üçün toxun</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {NOTIFICATION_TONE_OPTIONS.map((opt) => {
                  const selected = notificationTone === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onNotificationToneChange(opt.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
                          : 'bg-neutral-800/75 border-white/10 text-neutral-300 hover:bg-neutral-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inbox History List */}
            <div className="flex-1 overflow-y-auto thin-scroll p-3 space-y-2">
              {notificationHistory.length === 0 ? (
                <div className="py-10 text-center text-xs text-neutral-400">
                  Hələlik bildiriş yoxdur.
                </div>
              ) : (
                notificationHistory.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                      item.read
                        ? 'bg-neutral-800/50 border-white/5 opacity-80'
                        : 'bg-amber-500/10 border-amber-400/35'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNotificationClick(item);
                      }}
                      className="flex items-start gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          item.read ? 'bg-neutral-600' : 'bg-amber-400'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white truncate">{item.title}</span>
                          <span className="text-[10px] text-neutral-400 tabular-nums shrink-0">
                            {formatEntryTime(item.createdAt)}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-300 leading-snug mt-0.5">{item.body}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNotification(item.id)}
                      className="p-1 rounded hover:bg-white/10 text-neutral-500 hover:text-rose-300 cursor-pointer shrink-0"
                      aria-label="Bildirişi sil"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))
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

            <div className="relative z-10 flex flex-col items-center text-center mt-1 sm:mt-3 w-full max-w-2xl">
              <div
                className={`font-display font-bold tracking-tight text-white tabular-nums drop-shadow-lg ${
                  widgetSettings.compactClock ? 'text-3xl sm:text-5xl' : 'text-5xl sm:text-7xl'
                }`}
              >
                {hours}:{minutes}
              </div>
              <div className="mt-0.5 text-xs sm:text-sm font-medium text-white/90 drop-shadow">
                {dateLabel}
              </div>

              <HomeWidgetsGrid
                snapshot={snapshot}
                nowMs={now.getTime()}
                settings={widgetSettings}
                accent={activeAccent}
                onHarvestResource={onHarvestResource}
                onFinishBuilderWithGems={onFinishBuilderWithGems}
                onLaunchAction={(action) => (onLaunchAction ? onLaunchAction(action) : onLaunchGame())}
                onOpenCustomizer={() => setWidgetEditorOpen(true)}
              />
            </div>

            <div className="relative z-10 flex flex-col items-center my-auto pt-3 w-full">
              <div className="flex flex-wrap items-start justify-center gap-4 sm:gap-8">
                <button
                  type="button"
                  onClick={onLaunchGame}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="relative w-18 h-18 sm:w-24 sm:h-24 rounded-[22px] sm:rounded-[24px] overflow-hidden shadow-2xl ring-2 ring-white/25 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 bg-amber-950 flex items-center justify-center">
                    {!iconFailed ? (
                      <img
                        src={APP_ICON_URL}
                        alt="Clash of Clans"
                        referrerPolicy="no-referrer"
                        onError={() => setIconFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Shield className="w-9 h-9 text-amber-300" />
                    )}
                    {snapshot.pendingLoot > 0 && (
                      <span
                        className={`absolute top-1.5 right-1.5 min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center shadow ${activeAccent.badgeClass}`}
                      >
                        !
                      </span>
                    )}
                  </div>
                  <span className="font-display text-xs sm:text-base font-bold text-white drop-shadow">
                    Clash of Clans
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onLaunchBuilderBase}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="relative w-18 h-18 sm:w-24 sm:h-24 rounded-[22px] sm:rounded-[24px] overflow-hidden shadow-2xl ring-2 ring-indigo-300/40 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 bg-gradient-to-br from-indigo-600 via-purple-700 to-slate-950 flex items-center justify-center">
                    <Moon className="w-8 h-8 sm:w-11 sm:h-11 text-amber-200 drop-shadow-md" />
                    <span className="absolute bottom-1.5 right-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-400 text-neutral-950 flex items-center justify-center shadow">
                      <Hammer className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </span>
                  </div>
                  <span className="font-display text-xs sm:text-base font-bold text-white drop-shadow">
                    Gecə Kəndi
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onLaunchClan}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="relative w-18 h-18 sm:w-24 sm:h-24 rounded-[22px] sm:rounded-[24px] overflow-hidden shadow-2xl ring-2 ring-sky-300/35 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 bg-gradient-to-br from-sky-500 via-indigo-600 to-slate-900 flex items-center justify-center">
                    <MessageSquare className="w-8 h-8 sm:w-11 sm:h-11 text-white drop-shadow-md" />
                    <span className="absolute bottom-1.5 right-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-400 text-neutral-950 flex items-center justify-center shadow">
                      <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </span>
                  </div>
                  <span className="font-display text-xs sm:text-base font-bold text-white drop-shadow">
                    Klan
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onLaunchGallery}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="relative w-18 h-18 sm:w-24 sm:h-24 rounded-[22px] sm:rounded-[24px] overflow-hidden shadow-2xl ring-2 ring-fuchsia-300/35 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 bg-gradient-to-br from-fuchsia-600 via-purple-700 to-slate-900 flex items-center justify-center">
                    <Images className="w-8 h-8 sm:w-11 sm:h-11 text-fuchsia-200 drop-shadow-md" />
                    {galleryCount > 0 && (
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 min-w-5 h-5 rounded-full bg-amber-400 text-neutral-950 text-[10px] font-extrabold flex items-center justify-center shadow tabular-nums">
                        {galleryCount}
                      </span>
                    )}
                  </div>
                  <span className="font-display text-xs sm:text-base font-bold text-white drop-shadow">
                    Qalereya
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onLaunchWiki}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="relative w-18 h-18 sm:w-24 sm:h-24 rounded-[22px] sm:rounded-[24px] overflow-hidden shadow-2xl ring-2 ring-cyan-300/35 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 bg-gradient-to-br from-cyan-500 via-sky-700 to-slate-900 flex items-center justify-center">
                    <BookOpen className="w-8 h-8 sm:w-11 sm:h-11 text-cyan-100 drop-shadow-md" />
                    <span className="absolute bottom-1.5 right-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-400 text-neutral-950 flex items-center justify-center shadow">
                      <Calculator className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </span>
                  </div>
                  <span className="font-display text-xs sm:text-base font-bold text-white drop-shadow">
                    Bələdçi
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onLaunchProfile}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="relative w-18 h-18 sm:w-24 sm:h-24 rounded-[22px] sm:rounded-[24px] overflow-hidden shadow-2xl ring-2 ring-amber-400/40 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 bg-gradient-to-br from-amber-500 via-orange-600 to-slate-900 flex items-center justify-center">
                    <Trophy className="w-8 h-8 sm:w-11 sm:h-11 text-amber-100 drop-shadow-md" />
                    {unclaimedLeagueRewardsCount > 0 && (
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 min-w-5 h-5 rounded-full bg-emerald-400 text-neutral-950 text-[10px] font-extrabold flex items-center justify-center shadow tabular-nums">
                        {unclaimedLeagueRewardsCount}
                      </span>
                    )}
                  </div>
                  <span className="font-display text-xs sm:text-base font-bold text-white drop-shadow">
                    Profil
                  </span>
                </button>
              </div>
              <p className="mt-2.5 text-xs text-white/80 drop-shadow text-center">
                {snapshot.pendingLoot > 0
                  ? `${formatNumber(snapshot.pendingLoot)} yığılmamış resurs gözləyir`
                  : 'Oyunu, Klanı, Qalereyanı, Bələdçini və ya Profil tətbiqini açmaq üçün toxun'}
              </p>
            </div>

            <div className="relative z-10 text-xs text-white/70">
              Yüngül Android Emulator · Clash of Clans, Klan, Qalereya, Bələdçi və Profil Liqası
            </div>

            {widgetEditorOpen && (
              <WidgetCustomizerModal
                settings={widgetSettings}
                accent={activeAccent}
                onChange={onUpdateWidgetSettings}
                onReset={onResetWidgetSettings}
                onClose={() => setWidgetEditorOpen(false)}
              />
            )}
          </div>
        )}

        {screen === 'recents' && (
          <div className="relative flex flex-col items-center justify-center h-full w-full p-4 sm:p-6 overflow-hidden">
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

            <div className="relative z-10 flex flex-col items-center w-full max-w-3xl max-h-full animate-pop-in">
              <div className="w-full flex items-center justify-between mb-4 px-1">
                <h2 className="font-display text-lg font-bold text-white">Son tətbiqlər</h2>
                {(gameRunning || builderBaseRunning || clanRunning || galleryRunning || wikiRunning || profileRunning) && (
                  <button
                    type="button"
                    onClick={onCloseAllApps}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-rose-500/25 border border-white/15 text-xs font-bold text-neutral-200 hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hamısını bağla
                  </button>
                )}
              </div>

              {gameRunning || builderBaseRunning || clanRunning || galleryRunning || wikiRunning || profileRunning ? (
                <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3.5 overflow-y-auto thin-scroll pb-2">
                  {gameRunning && (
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
                        className="w-full text-left p-4 bg-gradient-to-br from-emerald-900/90 via-emerald-950 to-neutral-900 hover:brightness-110 transition-all cursor-pointer"
                      >
                        <div className="text-[11px] text-emerald-300 font-medium mb-1">Davam etmək üçün toxun</div>
                        <div className="font-display text-lg font-bold text-white mb-3">
                          Town Hall — Səviyyə {snapshot.thLevel}
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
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
                  )}

                  {builderBaseRunning && (
                    <div className="w-full rounded-2xl overflow-hidden bg-neutral-900 border border-indigo-400/30 shadow-2xl">
                      <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-800/90 border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center">
                            <Moon className="w-3.5 h-3.5 text-amber-200" />
                          </div>
                          <span className="text-sm font-semibold text-white">Gecə Kəndi</span>
                        </div>
                        <button
                          type="button"
                          onClick={onCloseBuilderBase}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Bağla
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={onLaunchBuilderBase}
                        className="w-full text-left p-4 bg-gradient-to-br from-indigo-900/90 via-purple-950 to-neutral-900 hover:brightness-110 transition-all cursor-pointer"
                      >
                        <div className="text-[11px] text-indigo-300 font-medium mb-1">Builder Base 2.0</div>
                        <div className="font-display text-lg font-bold text-white mb-3">
                          Builder Hall — Səviyyə {builderBaseSnapshot.bhLevel}
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                          <div>
                            <div className="text-neutral-400">Gecə Qızılı</div>
                            <div className="font-bold text-amber-300 text-sm">{formatNumber(builderBaseSnapshot.builderGold)}</div>
                          </div>
                          <div>
                            <div className="text-neutral-400">Gecə Eliksiri</div>
                            <div className="font-bold text-fuchsia-300 text-sm">{formatNumber(builderBaseSnapshot.builderElixir)}</div>
                          </div>
                          <div>
                            <div className="text-neutral-400">Kubok</div>
                            <div className="font-bold text-sky-300 text-sm">{builderBaseSnapshot.trophiesBB}</div>
                          </div>
                        </div>
                      </button>
                    </div>
                  )}

                  {clanRunning && (
                    <div className="w-full rounded-2xl overflow-hidden bg-neutral-900 border border-sky-400/30 shadow-2xl">
                      <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-800/90 border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center">
                            <MessageSquare className="w-3.5 h-3.5 text-white" />
                          </div>
                          <span className="text-sm font-semibold text-white">Klan</span>
                        </div>
                        <button
                          type="button"
                          onClick={onCloseClan}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Bağla
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={onLaunchClan}
                        className="w-full text-left p-4 bg-gradient-to-br from-sky-900/85 via-indigo-950 to-neutral-900 hover:brightness-110 transition-all cursor-pointer"
                      >
                        <div className="text-[11px] text-sky-300 font-medium mb-1">
                          {clanSnapshot.messageCount} mesaj · Klan Söhbəti
                        </div>
                        <div className="font-display text-lg font-bold text-white mb-2">
                          Klan və Reytinq
                        </div>
                        <p className="text-xs text-neutral-300 truncate">
                          Son mesaj: {clanSnapshot.lastMessage}
                        </p>
                      </button>
                    </div>
                  )}

                  {galleryRunning && (
                    <div className="w-full rounded-2xl overflow-hidden bg-neutral-900 border border-fuchsia-400/30 shadow-2xl">
                      <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-800/90 border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-fuchsia-600 to-purple-800 flex items-center justify-center">
                            <Images className="w-3.5 h-3.5 text-white" />
                          </div>
                          <span className="text-sm font-semibold text-white">Qalereya</span>
                        </div>
                        <button
                          type="button"
                          onClick={onCloseGallery}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Bağla
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={onLaunchGallery}
                        className="w-full text-left p-4 bg-gradient-to-br from-fuchsia-950/90 via-purple-950 to-neutral-900 hover:brightness-110 transition-all cursor-pointer"
                      >
                        <div className="text-[11px] text-fuchsia-300 font-medium mb-1">
                          {galleryCount} saxlanılan döyüş şəkli
                        </div>
                        <div className="font-display text-lg font-bold text-white mb-2">
                          Döyüş Qalereyası
                        </div>
                        <p className="text-xs text-neutral-300 truncate">
                          Xəritə görüntüləri, 3 ulduzlu hücumlar və təkrar arxivi
                        </p>
                      </button>
                    </div>
                  )}

                  {wikiRunning && (
                    <div className="w-full rounded-2xl overflow-hidden bg-neutral-900 border border-cyan-400/30 shadow-2xl">
                      <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-800/90 border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-cyan-500 to-sky-700 flex items-center justify-center">
                            <BookOpen className="w-3.5 h-3.5 text-white" />
                          </div>
                          <span className="text-sm font-semibold text-white">Taktika &amp; Bələdçi</span>
                        </div>
                        <button
                          type="button"
                          onClick={onCloseWiki}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Bağla
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={onLaunchWiki}
                        className="w-full text-left p-4 bg-gradient-to-br from-cyan-950/90 via-sky-950 to-neutral-900 hover:brightness-110 transition-all cursor-pointer"
                      >
                        <div className="text-[11px] text-cyan-300 font-medium mb-1 tabular-nums">
                          Town Hall {snapshot.thLevel} · Ordu &amp; Zərər Analizi
                        </div>
                        <div className="font-display text-lg font-bold text-white mb-2">
                          Bələdçi &amp; Kalkulyator
                        </div>
                        <p className="text-xs text-neutral-300 truncate">
                          Əsgər statistikası, İldırım hesabı və ordu gücü planlayıcısı
                        </p>
                      </button>
                    </div>
                  )}

                  {profileRunning && (
                    <div className="w-full rounded-2xl overflow-hidden bg-neutral-900 border border-amber-400/35 shadow-2xl">
                      <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-800/90 border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                            <Trophy className="w-3.5 h-3.5 text-neutral-950" />
                          </div>
                          <span className="text-sm font-semibold text-white">Profil &amp; Liqa</span>
                        </div>
                        <button
                          type="button"
                          onClick={onCloseProfile}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Bağla
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={onLaunchProfile}
                        className="w-full text-left p-4 bg-gradient-to-br from-amber-950/90 via-neutral-900 to-neutral-950 hover:brightness-110 transition-all cursor-pointer"
                      >
                        <div className="text-[11px] text-amber-300 font-medium mb-1 tabular-nums">
                          {snapshot.trophies} Kubok · Town Hall {snapshot.thLevel}
                        </div>
                        <div className="font-display text-lg font-bold text-white mb-2">
                          Başçı Profili &amp; Liqa
                        </div>
                        <p className="text-xs text-neutral-300 truncate">
                          4 Qəhrəman vitrini, 8 pilləli Kubok Yolu və Əfsanə Liqası sıralaması
                        </p>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full max-w-md rounded-2xl bg-neutral-900/80 border border-white/10 p-8 text-center">
                  <p className="text-sm text-neutral-300 mb-4">Açıq tətbiq yoxdur.</p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={onLaunchGame}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold cursor-pointer"
                    >
                      Clash of Clans
                    </button>
                    <button
                      type="button"
                      onClick={onLaunchBuilderBase}
                      className="px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold cursor-pointer"
                    >
                      Gecə Kəndi
                    </button>
                    <button
                      type="button"
                      onClick={onLaunchClan}
                      className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-neutral-950 text-xs font-bold cursor-pointer"
                    >
                      Klan
                    </button>
                    <button
                      type="button"
                      onClick={onLaunchGallery}
                      className="px-3.5 py-2 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 text-neutral-950 text-xs font-bold cursor-pointer"
                    >
                      Qalereya
                    </button>
                    <button
                      type="button"
                      onClick={onLaunchWiki}
                      className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-neutral-950 text-xs font-bold cursor-pointer"
                    >
                      Bələdçi
                    </button>
                    <button
                      type="button"
                      onClick={onLaunchProfile}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-neutral-950 text-xs font-extrabold cursor-pointer"
                    >
                      Profil
                    </button>
                  </div>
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

        {screen === 'builder_base' && (
          <div className="h-full w-full">
            {builderBaseContent}
          </div>
        )}

        {screen === 'gallery' && (
          <div className="h-full w-full">
            {galleryContent}
          </div>
        )}

        {screen === 'wiki' && (
          <div className="h-full w-full">
            {wikiContent}
          </div>
        )}

        {screen === 'profile' && (
          <div className="h-full w-full">
            {profileContent}
          </div>
        )}

        <div className={`h-full w-full ${screen === 'game' ? 'block' : 'hidden'}`}>
          {children}
        </div>

        {isLocked && (
          <LockScreen
            hours={hours}
            minutes={minutes}
            dateLabel={dateLabel}
            nowMs={now.getTime()}
            wallpaperUrl={WALLPAPER_URL}
            wallpaperIsEmerald={wallpaper === 'emerald'}
            wallpaperBgClass={activeWallpaper.bgClass}
            wallpaperFailed={wallpaperFailed}
            isNight={isNight}
            pinLockEnabled={pinLockEnabled}
            expectedPin={pinCode}
            snapshot={snapshot}
            extraTimers={lockScreenTimers}
            unreadNotifCount={unreadNotifCount}
            onUnlock={() => setIsLocked(false)}
          />
        )}
      </main>

      {/* Slim Android Navigation Bar */}
      <nav
        className="relative z-50 flex items-center justify-around h-10 bg-neutral-950/95 border-t border-white/10 shrink-0"
        aria-label="Android naviqasiya paneli"
      >
        <button
          type="button"
          disabled={isLocked}
          onClick={handleBack}
          className={`flex items-center justify-center w-16 h-8 rounded-full hover:bg-white/10 active:scale-95 transition-all text-neutral-300 hover:text-white ${
            isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
          }`}
          aria-label="Geri"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          disabled={isLocked}
          onClick={() => {
            if (isLocked) return;
            setShadeOpen(false);
            onScreenChange('home');
          }}
          className={`flex items-center justify-center w-16 h-8 rounded-full hover:bg-white/10 active:scale-95 transition-all text-neutral-300 hover:text-white ${
            isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
          }`}
          aria-label="Ana ekran"
        >
          <Circle className="w-4 h-4 fill-current" />
        </button>

        <button
          type="button"
          disabled={isLocked}
          onClick={() => {
            if (isLocked) return;
            setShadeOpen(false);
            onScreenChange(screen === 'recents' ? (gameRunning ? 'game' : 'home') : 'recents');
          }}
          className={`flex items-center justify-center w-16 h-8 rounded-full hover:bg-white/10 active:scale-95 transition-all text-neutral-300 hover:text-white ${
            isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
          }`}
          aria-label="Son tətbiqlər"
        >
          <Square className="w-3.5 h-3.5" />
        </button>
      </nav>
    </div>
  );
}
