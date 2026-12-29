import {
  BookOpen,
  Clock,
  Coins,
  Crown,
  Droplet,
  FlaskConical,
  Shield,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import {
  BUILDING_DEFS,
  formatDuration,
  formatNumber,
  getResourceCapacities,
  getTownHallLevel,
  MAGIC_ITEM_DEFS,
  MAGIC_ITEM_ORDER,
  ROYAL_CHAMPION_UNLOCK_TH,
} from '../../game/config';
import type { GameState, MagicItemType } from '../../game/types';

interface MagicItemsDrawerProps {
  state: GameState;
  nowMs: number;
  onUseMagicItem: (type: MagicItemType) => void;
  onClose: () => void;
}

export function MagicItemsDrawer({
  state,
  nowMs,
  onUseMagicItem,
  onClose,
}: MagicItemsDrawerProps) {
  const activeBuilds = state.buildings.filter((b) => b.buildEndsAt !== null);
  const longestBuild =
    activeBuilds.length > 0
      ? [...activeBuilds].sort((a, b) => (b.buildEndsAt ?? 0) - (a.buildEndsAt ?? 0))[0]
      : null;

  const collectorCount = state.buildings.filter(
    (b) => (b.type === 'gold_mine' || b.type === 'elixir_collector') && !b.buildEndsAt
  ).length;

  const trainingRemSec = state.magicBoosts.trainingBoostEndsAt
    ? Math.max(0, (state.magicBoosts.trainingBoostEndsAt - nowMs) / 1000)
    : 0;
  const resourceRemSec = state.magicBoosts.resourceBoostEndsAt
    ? Math.max(0, (state.magicBoosts.resourceBoostEndsAt - nowMs) / 1000)
    : 0;

  const { maxGold, maxElixir } = getResourceCapacities(state.buildings);
  const thLevel = getTownHallLevel(state.buildings);
  const upgradeableWallsCount = state.buildings.filter(
    (b) => b.type === 'wall' && !b.buildEndsAt && b.level < BUILDING_DEFS.wall.maxLevel
  ).length;
  const heroCandidates: Array<{ name: string; lv: number }> = [
    { name: 'Barbar Kralı', lv: state.kingLevel || 1 },
    ...(thLevel >= 3 ? [{ name: 'Oxçu Kraliçası', lv: state.queenLevel || 1 }] : []),
    ...(thLevel >= 5 ? [{ name: 'Böyük Mühafiz', lv: state.wardenLevel || 1 }] : []),
    ...(thLevel >= ROYAL_CHAMPION_UNLOCK_TH ? [{ name: 'Kral Çempionu', lv: state.championLevel || 1 }] : []),
  ].filter((h) => h.lv < 8);
  const nextHeroTarget =
    heroCandidates.length > 0 ? [...heroCandidates].sort((a, b) => a.lv - b.lv)[0] : null;

  const totalOwned = MAGIC_ITEM_ORDER.reduce((sum, t) => sum + (state.magicItems[t] || 0), 0);

  const renderIcon = (type: MagicItemType, accent: string) => {
    switch (type) {
      case 'book_of_building':
        return <BookOpen className="w-7 h-7" style={{ color: accent }} />;
      case 'book_of_heroes':
        return <Crown className="w-7 h-7" style={{ color: accent }} />;
      case 'training_potion':
        return <Zap className="w-7 h-7" style={{ color: accent }} />;
      case 'resource_potion':
        return <TrendingUp className="w-7 h-7" style={{ color: accent }} />;
      case 'rune_of_gold':
        return <Coins className="w-7 h-7" style={{ color: accent }} />;
      case 'rune_of_elixir':
        return <Droplet className="w-7 h-7" style={{ color: accent }} />;
      case 'wall_ring':
        return <Shield className="w-7 h-7" style={{ color: accent }} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col bg-neutral-900 border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-white">Sehrli Əşyalar</h2>
              <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
                Çantada: {totalOwned} əşya · Hər növdən maks. 5 ədəd
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-neutral-300 hover:text-white cursor-pointer"
            aria-label="Bağla"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-4">
          {/* Active Boosts Banner */}
          {(trainingRemSec > 0 || resourceRemSec > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {trainingRemSec > 0 && (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-fuchsia-500/15 border border-fuchsia-400/40 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Zap className="w-4 h-4 text-fuchsia-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-fuchsia-200">Məşq İksiri aktivdir</div>
                      <div className="text-[11px] text-fuchsia-300/80">Ordu sürəti 4×</div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 text-sm font-extrabold text-white tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-fuchsia-300" />
                    {formatDuration(trainingRemSec)}
                  </div>
                </div>
              )}

              {resourceRemSec > 0 && (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <TrendingUp className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-emerald-200">Resurs İksiri aktivdir</div>
                      <div className="text-[11px] text-emerald-300/80">Mədən hasilatı 2×</div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 text-sm font-extrabold text-white tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-emerald-300" />
                    {formatDuration(resourceRemSec)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Inventory Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {MAGIC_ITEM_ORDER.map((type) => {
              const def = MAGIC_ITEM_DEFS[type];
              const count = state.magicItems[type] || 0;

              let statusLine = '';
              let disabled = count <= 0;
              let buttonLabel = 'İstifadə et';

              if (type === 'book_of_building') {
                if (longestBuild) {
                  const rem = Math.max(0, ((longestBuild.buildEndsAt ?? nowMs) - nowMs) / 1000);
                  statusLine = `${BUILDING_DEFS[longestBuild.type].name} · ${formatDuration(rem)} qalıb`;
                } else {
                  statusLine = 'Aktiv bina tikintisi yoxdur';
                  disabled = true;
                }
              } else if (type === 'book_of_heroes') {
                if (nextHeroTarget) {
                  statusLine = `Hədəf: ${nextHeroTarget.name} (Sv.${nextHeroTarget.lv} → ${nextHeroTarget.lv + 1})`;
                  buttonLabel = 'Qəhrəmanı Yüksəlt';
                } else {
                  statusLine = 'Bütün açıq qəhrəmanlar maksimumdur';
                  disabled = true;
                }
              } else if (type === 'training_potion') {
                if (trainingRemSec > 0) {
                  statusLine = `Aktiv: ${formatDuration(trainingRemSec)} qalıb`;
                  buttonLabel = 'Uzat (+10 dəq)';
                } else if (state.trainingQueue.length > 0) {
                  statusLine = `Növbədə ${state.trainingQueue.length} əsgər var`;
                } else {
                  statusLine = 'Növbəti məşqləri 4× sürətləndirər';
                }
              } else if (type === 'resource_potion') {
                if (resourceRemSec > 0) {
                  statusLine = `Aktiv: ${formatDuration(resourceRemSec)} qalıb`;
                  buttonLabel = 'Uzat (+10 dəq)';
                } else {
                  statusLine = `${collectorCount} mədən/toplayıcıya təsir edir`;
                }
              } else if (type === 'rune_of_gold') {
                const gain = Math.max(0, maxGold - state.gold);
                if (gain > 0) {
                  statusLine = `+${formatNumber(gain)} Qızıl doldurur`;
                  buttonLabel = 'Anbarı Doldur';
                } else {
                  statusLine = 'Qızıl anbarı artıq doludur';
                  disabled = true;
                }
              } else if (type === 'rune_of_elixir') {
                const gain = Math.max(0, maxElixir - state.elixir);
                if (gain > 0) {
                  statusLine = `+${formatNumber(gain)} Eliksir doldurur`;
                  buttonLabel = 'Anbarı Doldur';
                } else {
                  statusLine = 'Eliksir anbarı artıq doludur';
                  disabled = true;
                }
              } else if (type === 'wall_ring') {
                if (upgradeableWallsCount > 0) {
                  statusLine = `${upgradeableWallsCount} divar yüksəldilə bilər`;
                  buttonLabel = '1 Divarı Yüksəlt';
                } else {
                  statusLine = 'Yüksəldiləcək divar yoxdur';
                  disabled = true;
                }
              }

              return (
                <div
                  key={type}
                  className={`rounded-2xl border p-4 flex flex-col gap-3 transition-colors ${
                    count > 0
                      ? 'bg-neutral-800/80 border-white/15'
                      : 'bg-neutral-900/60 border-white/10 opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 shrink-0"
                      style={{ backgroundColor: `${def.accent}20` }}
                    >
                      {renderIcon(type, def.accent)}
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-display text-2xl font-extrabold text-white leading-none">
                        ×{count}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-1">maks. {def.maxStack}</div>
                    </div>
                  </div>

                  <div className="flex-1">
                    <h3 className="font-display text-base font-bold text-white">{def.name}</h3>
                    <div className="text-[11px] font-semibold mt-0.5" style={{ color: def.accent }}>
                      {def.effectLabel}
                    </div>
                    <p className="text-xs text-neutral-300 mt-2 leading-snug">{def.shortDesc}</p>
                    <p className="text-[11px] text-neutral-400 mt-2 tabular-nums">{statusLine}</p>
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onUseMagicItem(type)}
                    className={`w-full py-2.5 rounded-xl text-xs font-extrabold transition-colors ${
                      disabled
                        ? 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                        : 'bg-amber-400 hover:bg-amber-300 text-neutral-950 cursor-pointer'
                    }`}
                  >
                    {count <= 0
                      ? 'Çantada yoxdur'
                      : type === 'book_of_building' && !longestBuild
                      ? 'Aktiv tikinti yoxdur'
                      : buttonLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer tip */}
        <div className="px-5 py-3 bg-neutral-950/70 border-t border-white/10 flex items-center gap-2 text-xs text-neutral-300">
          <FlaskConical className="w-4 h-4 text-amber-300 shrink-0" />
          <span>
            Yeni sehrli əşyaları <strong className="text-white">Gündəlik tapşırıqlar</strong>,{' '}
            <strong className="text-white">Ulduz Sandığı</strong>,{' '}
            <strong className="text-white">Nailiyyətlər</strong> və{' '}
            <strong className="text-white">Klan Müharibə Liqasından</strong> qazana bilərsən.
          </span>
        </div>
      </div>
    </div>
  );
}
