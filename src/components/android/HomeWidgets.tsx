import {
  ArrowDown,
  ArrowUp,
  Clock,
  Coins,
  Droplet,
  Eye,
  EyeOff,
  Flame,
  Gem,
  Hammer,
  Maximize2,
  Microscope,
  Minimize2,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Swords,
  TrendingUp,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { formatDuration, formatNumber, getGemCostForSeconds } from '../../game/config';
import type {
  HomeWidgetConfig,
  HomeWidgetId,
  HomeWidgetSettings,
  HomeWidgetStyle,
} from '../../game/types';

export interface HomeSnapshot {
  thLevel: number;
  gold: number;
  elixir: number;
  darkElixir: number;
  maxGold: number;
  maxElixir: number;
  maxDarkElixir: number;
  gems: number;
  trophies: number;
  armyReady: number;
  armyUsed: number;
  armyCap: number;
  pendingLoot: number;
  pendingGold: number;
  pendingElixir: number;
  pendingDarkElixir: number;
  collectorCapGold: number;
  collectorCapElixir: number;
  collectorCapDark: number;
  goldRatePerMin: number;
  elixirRatePerMin: number;
  darkRatePerMin: number;
  buildersBusy: number;
  buildersTotal: number;
  activeBuilders: Array<{
    id: string;
    name: string;
    targetLevel: number;
    endsAt: number;
    totalSec: number;
  }>;
  activeResearch: { name: string; targetLevel: number; startedAt: number; endsAt: number } | null;
  activeSuperTroops: Array<{ type: string; name: string; endsAt: number }>;
  trainingCount: number;
  trainingEndsAt: number | null;
  resourceBoostEndsAt: number | null;
}

export interface AccentVisualTokens {
  textClass: string;
  badgeClass: string;
  ringClass: string;
  tintSurfaceClass: string;
}

const WIDGET_META: Record<HomeWidgetId, { title: string; desc: string }> = {
  resources: {
    title: 'Resurs Yığımı',
    desc: 'Mədən və buruqlardan birbaşa qızıl, eliksir və qara eliksir yığın',
  },
  builders: {
    title: 'İnşaatçı Taymerləri',
    desc: 'Aktiv tikinti geri sayımları, irəliləyiş və daşla tamamlama',
  },
  army_lab: {
    title: 'Ordu və Laboratoriya',
    desc: 'Tədqiqat taymeri, təlim növbəsi və Super Qoşun müddətləri',
  },
  village_overview: {
    title: 'Kənd Xülasəsi',
    desc: 'Town Hall səviyyəsi, kubok, daş və resurs gücləndirmə taymeri',
  },
};

const STYLE_LABELS: Record<HomeWidgetStyle, string> = {
  glass: 'Şəffaf Şüşə',
  obsidian: 'Tünd Obsidian',
  tinted: 'Tema Rəngli',
};

function getSurfaceClass(style: HomeWidgetStyle, accent: AccentVisualTokens): string {
  if (style === 'obsidian') {
    return 'bg-neutral-950/88 border-white/12 shadow-xl';
  }
  if (style === 'tinted') {
    return `${accent.tintSurfaceClass} backdrop-blur-md shadow-xl`;
  }
  return 'bg-neutral-950/58 backdrop-blur-md border-white/15 shadow-xl';
}

interface HomeWidgetsGridProps {
  snapshot: HomeSnapshot;
  nowMs: number;
  settings: HomeWidgetSettings;
  accent: AccentVisualTokens;
  onHarvestResource: (target: 'all' | 'gold' | 'elixir' | 'dark_elixir') => void;
  onFinishBuilderWithGems: (buildingId: string) => void;
  onLaunchAction: (action: 'village' | 'army' | 'lab' | 'raid') => void;
  onOpenCustomizer: () => void;
}

export function HomeWidgetsGrid({
  snapshot,
  nowMs,
  settings,
  accent,
  onHarvestResource,
  onFinishBuilderWithGems,
  onLaunchAction,
  onOpenCustomizer,
}: HomeWidgetsGridProps) {
  const surfaceClass = getSurfaceClass(settings.style, accent);
  const enabledWidgets = settings.widgets.filter((w) => w.enabled);

  const renderResourcesWidget = (cfg: HomeWidgetConfig) => {
    const isWide = cfg.size === 'wide';
    const hasHarvestable = snapshot.pendingLoot > 0;
    const goldPct =
      snapshot.collectorCapGold > 0
        ? Math.min(100, Math.round((snapshot.pendingGold / snapshot.collectorCapGold) * 100))
        : 0;
    const elixirPct =
      snapshot.collectorCapElixir > 0
        ? Math.min(100, Math.round((snapshot.pendingElixir / snapshot.collectorCapElixir) * 100))
        : 0;
    const darkPct =
      snapshot.collectorCapDark > 0
        ? Math.min(100, Math.round((snapshot.pendingDarkElixir / snapshot.collectorCapDark) * 100))
        : 0;
    const boostRemSec =
      snapshot.resourceBoostEndsAt && snapshot.resourceBoostEndsAt > nowMs
        ? Math.max(0, (snapshot.resourceBoostEndsAt - nowMs) / 1000)
        : 0;

    const rows: Array<{
      key: 'gold' | 'elixir' | 'dark_elixir';
      label: string;
      stored: number;
      maxStorage: number;
      pending: number;
      ratePerMin: number;
      fillPct: number;
      textColor: string;
      barColor: string;
      icon: typeof Coins;
    }> = [
      {
        key: 'gold',
        label: 'Qızıl',
        stored: snapshot.gold,
        maxStorage: snapshot.maxGold,
        pending: snapshot.pendingGold,
        ratePerMin: snapshot.goldRatePerMin,
        fillPct: goldPct,
        textColor: 'text-amber-300',
        barColor: 'bg-amber-400',
        icon: Coins,
      },
      {
        key: 'elixir',
        label: 'Eliksir',
        stored: snapshot.elixir,
        maxStorage: snapshot.maxElixir,
        pending: snapshot.pendingElixir,
        ratePerMin: snapshot.elixirRatePerMin,
        fillPct: elixirPct,
        textColor: 'text-fuchsia-300',
        barColor: 'bg-fuchsia-400',
        icon: Droplet,
      },
    ];

    if (snapshot.collectorCapDark > 0 || snapshot.darkElixir > 0) {
      rows.push({
        key: 'dark_elixir',
        label: 'Qara Eliksir',
        stored: snapshot.darkElixir,
        maxStorage: snapshot.maxDarkElixir,
        pending: snapshot.pendingDarkElixir,
        ratePerMin: snapshot.darkRatePerMin,
        fillPct: darkPct,
        textColor: 'text-purple-300',
        barColor: 'bg-purple-400',
        icon: Flame,
      });
    }

    return (
      <section
        key={cfg.id}
        className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 ${surfaceClass} ${
          isWide ? 'md:col-span-2' : 'col-span-1'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Coins className={`w-4 h-4 shrink-0 ${accent.textClass}`} />
              <h3 className="text-xs font-bold text-white truncate">Resurs Yığımı</h3>
            </div>
            <p className="text-[11px] text-white/60 tabular-nums truncate">
              Mədəndə: {formatNumber(snapshot.pendingLoot)}
              {boostRemSec > 0 ? ` · 2× Güc (${formatDuration(boostRemSec)})` : ''}
            </p>
          </div>

          <button
            type="button"
            disabled={!hasHarvestable}
            onClick={() => onHarvestResource('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-transform active:scale-95 ${
              hasHarvestable
                ? `${accent.badgeClass} cursor-pointer shadow-sm`
                : 'bg-white/8 text-white/40 cursor-not-allowed'
            }`}
          >
            {hasHarvestable ? 'Hamısını yığ' : 'Mədən boşdur'}
          </button>
        </div>

        <div className={`grid gap-2 ${isWide ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1'}`}>
          {rows.map((row) => {
            const Icon = row.icon;
            const canTapRow = cfg.showQuickActions && row.pending > 0;
            const RowTag = canTapRow ? 'button' : 'div';
            return (
              <RowTag
                key={row.key}
                {...(canTapRow
                  ? {
                      type: 'button' as const,
                      onClick: () => onHarvestResource(row.key),
                      title: `${row.label} mədənini yığ`,
                    }
                  : {})}
                className={`w-full text-left rounded-xl bg-white/6 border border-white/10 px-2.5 py-2 transition-colors ${
                  canTapRow ? 'hover:bg-white/12 hover:border-white/20 cursor-pointer active:scale-[0.99]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                  <span className={`flex items-center gap-1.5 font-bold ${row.textColor} truncate`}>
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{row.label}</span>
                  </span>
                  <span className="font-bold text-white whitespace-nowrap">
                    {formatNumber(row.stored)}
                    {isWide ? (
                      <span className="text-white/45 font-normal"> / {formatNumber(row.maxStorage)}</span>
                    ) : null}
                  </span>
                </div>

                <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full ${row.barColor} transition-all duration-300`}
                    style={{ width: `${row.fillPct}%` }}
                  />
                </div>

                <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-white/65 tabular-nums">
                  <span>
                    {row.pending > 0 ? `+${formatNumber(row.pending)} hazır` : 'Yığılıb'}
                    {row.ratePerMin > 0 ? ` · ${row.ratePerMin}/dəq` : ''}
                  </span>
                  {canTapRow && (
                    <span className={`font-bold ${row.textColor} whitespace-nowrap`}>Yığ</span>
                  )}
                </div>
              </RowTag>
            );
          })}
        </div>
      </section>
    );
  };

  const renderBuildersWidget = (cfg: HomeWidgetConfig) => {
    const isWide = cfg.size === 'wide';
    const liveBuilders = snapshot.activeBuilders.filter((b) => b.endsAt > nowMs);
    const buildersFree = Math.max(0, snapshot.buildersTotal - liveBuilders.length);

    return (
      <section
        key={cfg.id}
        className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 ${surfaceClass} ${
          isWide ? 'md:col-span-2' : 'col-span-1'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Hammer className={`w-4 h-4 shrink-0 ${accent.textClass}`} />
              <h3 className="text-xs font-bold text-white truncate">İnşaatçı Taymerləri</h3>
            </div>
            <p className="text-[11px] text-white/60 tabular-nums">
              Boş: {buildersFree}/{snapshot.buildersTotal} · Aktiv: {liveBuilders.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onLaunchAction('village')}
            className="px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-[11px] font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            Kəndi aç
          </button>
        </div>

        {liveBuilders.length === 0 ? (
          <button
            type="button"
            onClick={() => onLaunchAction('village')}
            className="w-full rounded-xl bg-white/6 hover:bg-white/10 border border-white/10 px-3 py-3 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-white/90">Bütün inşaatçılar hazırdır</span>
              <span className="font-bold text-emerald-300 tabular-nums whitespace-nowrap">
                {buildersFree}/{snapshot.buildersTotal} boş
              </span>
            </div>
            <p className="text-[11px] text-white/55 mt-0.5">
              Yeni tikinti və ya təkmilləşdirmə başlatmaq üçün toxunun.
            </p>
          </button>
        ) : (
          <div className={`grid gap-2 ${isWide && liveBuilders.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
            {liveBuilders.map((b) => {
              const remSec = Math.max(0, (b.endsAt - nowMs) / 1000);
              const pct = Math.min(100, Math.max(4, ((b.totalSec - remSec) / Math.max(1, b.totalSec)) * 100));
              const gemCost = getGemCostForSeconds(remSec);
              const canAffordGems = snapshot.gems >= gemCost;

              return (
                <div
                  key={b.id}
                  className="rounded-xl bg-white/6 border border-white/10 px-2.5 py-2 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                    <button
                      type="button"
                      onClick={() => onLaunchAction('village')}
                      className="font-semibold text-white hover:text-amber-300 truncate text-left cursor-pointer"
                    >
                      {b.name} · Sv.{b.targetLevel}
                    </button>
                    <span className="font-bold text-amber-300 whitespace-nowrap shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDuration(remSec)}
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {cfg.showQuickActions && (
                    <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px]">
                      <span className="text-white/55 tabular-nums">{Math.round(pct)}% tamamlandı</span>
                      <button
                        type="button"
                        onClick={() => onFinishBuilderWithGems(b.id)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-bold tabular-nums whitespace-nowrap cursor-pointer transition-colors ${
                          canAffordGems
                            ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200'
                            : 'bg-white/6 border border-white/10 text-white/45'
                        }`}
                      >
                        <Gem className="w-2.5 h-2.5" />
                        Bitir · {gemCost}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  const renderArmyLabWidget = (cfg: HomeWidgetConfig) => {
    const isWide = cfg.size === 'wide';
    const researchActive =
      snapshot.activeResearch && snapshot.activeResearch.endsAt > nowMs ? snapshot.activeResearch : null;
    const researchRemSec = researchActive ? Math.max(0, (researchActive.endsAt - nowMs) / 1000) : 0;
    const researchTotalSec = researchActive
      ? Math.max(1, (researchActive.endsAt - researchActive.startedAt) / 1000)
      : 1;
    const researchPct = researchActive
      ? Math.min(100, Math.max(0, ((researchTotalSec - researchRemSec) / researchTotalSec) * 100))
      : 0;
    const trainingRemSec =
      snapshot.trainingEndsAt && snapshot.trainingEndsAt > nowMs
        ? Math.max(0, (snapshot.trainingEndsAt - nowMs) / 1000)
        : 0;
    const activeSupers = snapshot.activeSuperTroops.filter((s) => s.endsAt > nowMs);

    return (
      <section
        key={cfg.id}
        className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 ${surfaceClass} ${
          isWide ? 'md:col-span-2' : 'col-span-1'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Microscope className={`w-4 h-4 shrink-0 ${accent.textClass}`} />
              <h3 className="text-xs font-bold text-white truncate">Ordu və Laboratoriya</h3>
            </div>
            <p className="text-[11px] text-white/60 tabular-nums">
              Ordu: {snapshot.armyUsed}/{snapshot.armyCap} yer
              {activeSupers.length > 0 ? ` · ${activeSupers.length} Super` : ''}
            </p>
          </div>

          {cfg.showQuickActions && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onLaunchAction('army')}
                className="px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-[11px] font-semibold text-white whitespace-nowrap cursor-pointer"
              >
                Ordu
              </button>
              <button
                type="button"
                onClick={() => onLaunchAction('raid')}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer ${accent.badgeClass}`}
              >
                Hücum et
              </button>
            </div>
          )}
        </div>

        <div className={`grid gap-2 ${isWide ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
          <button
            type="button"
            onClick={() => onLaunchAction('lab')}
            className="w-full text-left rounded-xl bg-white/6 hover:bg-white/10 border border-white/10 px-2.5 py-2 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
              <span className="flex items-center gap-1.5 text-white/90 truncate">
                <Microscope className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span className="truncate">
                  {researchActive
                    ? `${researchActive.name} → Sv.${researchActive.targetLevel}`
                    : 'Laboratoriya boşdur'}
                </span>
              </span>
              <span className={`font-bold whitespace-nowrap ${researchActive ? 'text-sky-300' : 'text-white/55'}`}>
                {researchActive ? formatDuration(researchRemSec) : 'Tədqiq et'}
              </span>
            </div>
            {researchActive && (
              <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-fuchsia-400 transition-all duration-300"
                  style={{ width: `${researchPct}%` }}
                />
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => onLaunchAction('army')}
            className="w-full text-left rounded-xl bg-white/6 hover:bg-white/10 border border-white/10 px-2.5 py-2 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
              <span className="flex items-center gap-1.5 text-white/90 truncate">
                <Swords className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                <span className="truncate">
                  {trainingRemSec > 0 ? `Təlim növbəsi (${snapshot.trainingCount})` : 'Təlim növbəsi boşdur'}
                </span>
              </span>
              <span className={`font-bold whitespace-nowrap ${trainingRemSec > 0 ? 'text-fuchsia-300' : 'text-white/55'}`}>
                {trainingRemSec > 0 ? formatDuration(trainingRemSec) : 'Hazırla'}
              </span>
            </div>
            {activeSupers.length > 0 && (
              <div className="mt-1 text-[10px] text-amber-300 truncate tabular-nums">
                {activeSupers.map((s) => `${s.name} (${formatDuration(Math.max(0, (s.endsAt - nowMs) / 1000))})`).join(' · ')}
              </div>
            )}
          </button>
        </div>
      </section>
    );
  };

  const renderVillageOverviewWidget = (cfg: HomeWidgetConfig) => {
    const isWide = cfg.size === 'wide';
    const boostRemSec =
      snapshot.resourceBoostEndsAt && snapshot.resourceBoostEndsAt > nowMs
        ? Math.max(0, (snapshot.resourceBoostEndsAt - nowMs) / 1000)
        : 0;

    return (
      <section
        key={cfg.id}
        className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 ${surfaceClass} ${
          isWide ? 'md:col-span-2' : 'col-span-1'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Shield className={`w-4 h-4 shrink-0 ${accent.textClass}`} />
            <h3 className="text-xs font-bold text-white truncate">Kənd · Town Hall {snapshot.thLevel}</h3>
          </div>
          <span className="flex items-center gap-2 text-[11px] font-bold tabular-nums shrink-0">
            <span className="inline-flex items-center gap-1 text-sky-300">
              <Trophy className="w-3 h-3" />
              {snapshot.trophies}
            </span>
            <span className="text-white/30">·</span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Gem className="w-3 h-3" />
              {formatNumber(snapshot.gems)}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] tabular-nums">
          <div className="rounded-xl bg-white/6 border border-white/10 px-2.5 py-1.5">
            <div className="text-white/55 text-[10px]">Ordu gücü</div>
            <div className="font-bold text-white">
              {snapshot.armyUsed}/{snapshot.armyCap} yer
            </div>
          </div>
          <div className="rounded-xl bg-white/6 border border-white/10 px-2.5 py-1.5">
            <div className="text-white/55 text-[10px]">Resurs gücü</div>
            <div className={`font-bold ${boostRemSec > 0 ? 'text-emerald-300' : 'text-white/75'}`}>
              {boostRemSec > 0 ? (
                <span className="inline-flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {formatDuration(boostRemSec)}
                </span>
              ) : (
                'Standart 1×'
              )}
            </div>
          </div>
        </div>

        {cfg.showQuickActions && (
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
            <button
              type="button"
              onClick={() => onLaunchAction('village')}
              className="text-[11px] font-semibold text-white/85 hover:text-amber-300 cursor-pointer whitespace-nowrap"
            >
              Kəndə keç
            </button>
            <button
              type="button"
              onClick={() => onLaunchAction('raid')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${accent.badgeClass}`}
            >
              Hücum et
            </button>
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="mt-3.5 w-full">
      {enabledWidgets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full text-left">
          {enabledWidgets.map((cfg) => {
            if (cfg.id === 'resources') return renderResourcesWidget(cfg);
            if (cfg.id === 'builders') return renderBuildersWidget(cfg);
            if (cfg.id === 'army_lab') return renderArmyLabWidget(cfg);
            return renderVillageOverviewWidget(cfg);
          })}
        </div>
      ) : (
        <div className={`rounded-2xl border p-4 text-center ${surfaceClass}`}>
          <p className="text-xs text-white/75">Bütün ana ekran vidcetləri gizlədilib.</p>
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-3 px-1">
        <span className="text-[11px] text-white/65 tabular-nums truncate">
          {enabledWidgets.length}/{settings.widgets.length} vidcet aktiv · {STYLE_LABELS[settings.style]}
        </span>
        <button
          type="button"
          onClick={onOpenCustomizer}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-950/65 hover:bg-neutral-900/85 backdrop-blur-md border border-white/15 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <SlidersHorizontal className={`w-3.5 h-3.5 ${accent.textClass}`} />
          Vidcetləri fərdiləşdir
        </button>
      </div>
    </div>
  );
}

interface WidgetCustomizerModalProps {
  settings: HomeWidgetSettings;
  accent: AccentVisualTokens;
  onChange: (next: HomeWidgetSettings) => void;
  onReset: () => void;
  onClose: () => void;
}

export function WidgetCustomizerModal({
  settings,
  accent,
  onChange,
  onReset,
  onClose,
}: WidgetCustomizerModalProps) {
  const moveWidget = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= settings.widgets.length) return;
    const nextWidgets = [...settings.widgets];
    const [moved] = nextWidgets.splice(index, 1);
    nextWidgets.splice(target, 0, moved);
    onChange({ ...settings, widgets: nextWidgets });
  };

  const updateWidget = (id: HomeWidgetId, patch: Partial<HomeWidgetConfig>) => {
    onChange({
      ...settings,
      widgets: settings.widgets.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-neutral-900 border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-white/10 bg-neutral-950/60">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className={`w-4 h-4 shrink-0 ${accent.textClass}`} />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
                Ana Ekran Vidcetləri
              </h2>
              <p className="text-[11px] text-neutral-400 truncate">
                Sıralamanı, ölçünü, stili və sürətli düymələri seçin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-white/10 text-neutral-300 cursor-pointer"
            aria-label="Bağla"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-4">
          {/* Appearance & Clock Row */}
          <div className="space-y-3 pb-3 border-b border-white/10">
            <div>
              <div className="text-xs font-semibold text-neutral-300 mb-2">Vidcet görünüşü</div>
              <div className="grid grid-cols-3 gap-2">
                {(['glass', 'obsidian', 'tinted'] as HomeWidgetStyle[]).map((style) => {
                  const active = settings.style === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => onChange({ ...settings, style })}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                        active
                          ? `border-white bg-white/12 text-white ring-1 ${accent.ringClass}`
                          : 'border-white/10 bg-neutral-800/60 text-neutral-300 hover:bg-neutral-800'
                      }`}
                    >
                      {STYLE_LABELS[style]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-white">Yığcam saat başlığı</div>
                <div className="text-[11px] text-neutral-400">
                  Vidcetlər üçün yuxarıda daha çox yer açır
                </div>
              </div>
              <button
                type="button"
                onClick={() => onChange({ ...settings, compactClock: !settings.compactClock })}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  settings.compactClock
                    ? accent.badgeClass
                    : 'bg-neutral-800 border border-white/10 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                {settings.compactClock ? 'Yığcam' : 'Standart'}
              </button>
            </div>
          </div>

          {/* Per-Widget List */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-neutral-300">Vidcetlər və düzülüş</div>
            {settings.widgets.map((w, idx) => {
              const meta = WIDGET_META[w.id];
              return (
                <div
                  key={w.id}
                  className={`rounded-2xl border p-3 transition-colors ${
                    w.enabled
                      ? 'bg-neutral-800/75 border-white/15'
                      : 'bg-neutral-900/60 border-white/8 opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">{meta.title}</div>
                      <div className="text-[11px] text-neutral-400 leading-snug mt-0.5">{meta.desc}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateWidget(w.id, { enabled: !w.enabled })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        w.enabled
                          ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
                          : 'bg-neutral-800 border border-white/10 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {w.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {w.enabled ? 'Açıq' : 'Gizli'}
                    </button>
                  </div>

                  <div className="mt-2.5 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveWidget(idx, -1)}
                        className="p-1.5 rounded-lg bg-white/6 hover:bg-white/12 disabled:opacity-30 text-neutral-200 cursor-pointer disabled:cursor-not-allowed"
                        title="Yuxarı apar"
                        aria-label={`${meta.title} yuxarı`}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === settings.widgets.length - 1}
                        onClick={() => moveWidget(idx, 1)}
                        className="p-1.5 rounded-lg bg-white/6 hover:bg-white/12 disabled:opacity-30 text-neutral-200 cursor-pointer disabled:cursor-not-allowed"
                        title="Aşağı apar"
                        aria-label={`${meta.title} aşağı`}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateWidget(w.id, { size: w.size === 'wide' ? 'compact' : 'wide' })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/14 border border-white/10 text-[11px] font-semibold text-neutral-200 whitespace-nowrap cursor-pointer"
                      >
                        {w.size === 'wide' ? (
                          <Minimize2 className="w-3 h-3 text-amber-300" />
                        ) : (
                          <Maximize2 className="w-3 h-3 text-sky-300" />
                        )}
                        {w.size === 'wide' ? 'Geniş (2×1)' : 'Yığcam (1×1)'}
                      </button>

                      <button
                        type="button"
                        onClick={() => updateWidget(w.id, { showQuickActions: !w.showQuickActions })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                          w.showQuickActions
                            ? 'bg-amber-500/18 border-amber-400/35 text-amber-200'
                            : 'bg-white/6 border-white/10 text-neutral-400'
                        }`}
                      >
                        <Zap className="w-3 h-3" />
                        {w.showQuickActions ? 'Düymələr açıq' : 'Sadə rejim'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-white/10 bg-neutral-950/75">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-xs font-semibold text-neutral-200 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Standarta qaytar
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${accent.badgeClass}`}
          >
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Hazır
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
