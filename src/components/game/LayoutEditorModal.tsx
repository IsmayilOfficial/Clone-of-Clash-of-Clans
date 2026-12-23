import {
  ArrowUpCircle,
  BookmarkCheck,
  Coins,
  Grid3x3,
  Layers,
  Paintbrush,
  Save,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BUILDING_DEFS,
  formatNumber,
  getBuildingUpgradeCost,
  getMaxBuildingsOfType,
  getTownHallLevel,
} from '../../game/config';
import type { GameState } from '../../game/types';

interface LayoutEditorModalProps {
  state: GameState;
  wallPaintActive: boolean;
  onSaveSlot: (slotIndex: number) => void;
  onLoadSlot: (slotIndex: number) => void;
  onApplyPreset: (preset: 'fortress' | 'ring') => void;
  onToggleWallPaint: () => void;
  onUpgradeAllWalls: () => void;
  onClose: () => void;
}

export function LayoutEditorModal({
  state,
  wallPaintActive,
  onSaveSlot,
  onLoadSlot,
  onApplyPreset,
  onToggleWallPaint,
  onUpgradeAllWalls,
  onClose,
}: LayoutEditorModalProps) {
  const thLevel = getTownHallLevel(state.buildings);
  const walls = state.buildings.filter((b) => b.type === 'wall');
  const maxWalls = getMaxBuildingsOfType('wall', thLevel);
  const wallMaxLv = BUILDING_DEFS.wall.maxLevel;
  const upgradeableWalls = walls.filter((w) => !w.buildEndsAt && w.level < wallMaxLv);
  const totalWallUpgradeCost = upgradeableWalls.reduce(
    (sum, w) => sum + getBuildingUpgradeCost('wall', w.level + 1),
    0
  );
  const wallCostSingle = getBuildingUpgradeCost('wall', 1);
  const canUpgradeWalls = upgradeableWalls.length > 0 && state.gold >= totalWallUpgradeCost;

  const formatSavedTime = (ts: number) => {
    if (!ts) return 'Boş yuva';
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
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
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">Plan Redaktoru və Divar Alətləri</h2>
              <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
                {state.buildings.length} bina · {walls.length}/{maxWalls} divar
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

        <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-5">
          {/* Saved Layout Slots */}
          <section className="space-y-3">
            <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
              <Grid3x3 className="w-4 h-4 text-emerald-300" />
              Saxlanılmış Kənd Planları
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {state.layouts.map((slot, idx) => {
                const count = Object.keys(slot.positions || {}).length;
                const isActive = state.activeLayoutIndex === idx;
                return (
                  <div
                    key={slot.id}
                    className={`rounded-2xl border p-4 flex flex-col gap-3 ${
                      isActive
                        ? 'bg-emerald-500/12 border-emerald-400/45'
                        : 'bg-neutral-800/75 border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-display text-sm font-bold text-white">{slot.name}</div>
                        <div className="text-[11px] text-neutral-400 mt-0.5 tabular-nums">
                          {count > 0 ? `${count} bina · ${formatSavedTime(slot.savedAt)}` : 'Boş yuva'}
                        </div>
                      </div>
                      {isActive && <BookmarkCheck className="w-4 h-4 text-emerald-300 shrink-0" />}
                    </div>

                    <div className="flex flex-col gap-1.5 mt-auto">
                      <button
                        type="button"
                        onClick={() => onSaveSlot(idx)}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Bu düzülüşü saxla
                      </button>
                      <button
                        type="button"
                        disabled={count === 0}
                        onClick={() => onLoadSlot(idx)}
                        className={`w-full px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                          count > 0
                            ? 'bg-white/10 hover:bg-white/15 text-white cursor-pointer'
                            : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                        }`}
                      >
                        Tətbiq et
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Auto Layout Presets */}
          <section className="space-y-3">
            <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              Hazır Müdafiə Düzülüşləri
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onApplyPreset('fortress')}
                className="text-left rounded-2xl border border-white/10 bg-neutral-800/75 hover:border-amber-400/45 p-4 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
                  <Shield className="w-4 h-4 text-amber-300" />
                  Mərkəzi Qala
                </div>
                <p className="text-xs text-neutral-400 mt-1 leading-snug">
                  Town Hall və Klan Qəsri mərkəzdə, müdafiə qüllələri və divarlar ön cəbhədə düzülür.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onApplyPreset('ring')}
                className="text-left rounded-2xl border border-white/10 bg-neutral-800/75 hover:border-sky-400/45 p-4 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
                  <Grid3x3 className="w-4 h-4 text-sky-300" />
                  Dairəvi Anbar Qoruması
                </div>
                <p className="text-xs text-neutral-400 mt-1 leading-snug">
                  Anbarlar və Qara Eliksir qurğuları içəridə, mədənlər və toplayıcılar kənarda qurulur.
                </p>
              </button>
            </div>
          </section>

          {/* Wall Tools */}
          <section className="rounded-2xl bg-neutral-800/75 border border-white/10 p-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
              <Paintbrush className="w-4 h-4 text-sky-300" />
              Divar Alətləri
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-neutral-900/80 border border-white/10 p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-white">Sürətli Divar Boyama</div>
                  <p className="text-[11px] text-neutral-400 mt-1 tabular-nums">
                    Boş xanələrə sürüşdürərək və ya toxunaraq ardıcıl divar qoy ({formatNumber(wallCostSingle)} qızıl/ədəd). Qalan limit: {Math.max(0, maxWalls - walls.length)}.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!wallPaintActive && walls.length >= maxWalls}
                  onClick={onToggleWallPaint}
                  className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold transition-colors ${
                    wallPaintActive
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 cursor-pointer'
                      : walls.length < maxWalls
                      ? 'bg-sky-500 hover:bg-sky-400 text-neutral-950 cursor-pointer'
                      : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                  }`}
                >
                  <Paintbrush className="w-3.5 h-3.5" />
                  {wallPaintActive ? 'Boyama aktivdir' : walls.length >= maxWalls ? 'Limit dolub' : 'Divar boyamağa başla'}
                </button>
              </div>

              <div className="rounded-xl bg-neutral-900/80 border border-white/10 p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-white">Bütün Divarları Təkmilləşdir</div>
                  <p className="text-[11px] text-neutral-400 mt-1 tabular-nums">
                    {upgradeableWalls.length > 0
                      ? `${upgradeableWalls.length} divar dərhal +1 səviyyəyə qaldırılacaq.`
                      : 'Bütün divarlar maksimum səviyyədədir.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!canUpgradeWalls}
                  onClick={onUpgradeAllWalls}
                  className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold tabular-nums transition-colors ${
                    canUpgradeWalls
                      ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950 cursor-pointer'
                      : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                  }`}
                >
                  <ArrowUpCircle className="w-3.5 h-3.5" />
                  <Coins className="w-3.5 h-3.5" />
                  {upgradeableWalls.length > 0 ? formatNumber(totalWallUpgradeCost) : 'Hazırdır'}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
