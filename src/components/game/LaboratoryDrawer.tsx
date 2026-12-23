import { useState } from 'react';
import {
  ArrowUpCircle,
  Clock,
  Droplet,
  Flame,
  FlaskConical,
  Gem,
  Lock,
  Microscope,
  MoveUpRight,
  Skull,
  Snowflake,
  Sparkles,
  Swords,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  formatDuration,
  formatNumber,
  getGemCostForSeconds,
  getLaboratoryLevel,
  getLaboratorySpeedMultiplier,
  getSpellScaledStats,
  getTownHallLevel,
  getTroopScaledStats,
  SPELL_DEFS,
  SPELL_ORDER,
  TROOP_DEFS,
  TROOP_ORDER,
} from '../../game/config';
import type {
  BuildingInstance,
  ResearchItem,
  SpellLevels,
  SpellType,
  TroopLevels,
  TroopType,
} from '../../game/types';
import { TroopSprite } from '../sprites/TroopSprite';

interface LaboratoryDrawerProps {
  buildings: BuildingInstance[];
  troopLevels: TroopLevels;
  spellLevels: SpellLevels;
  activeResearch: ResearchItem | null;
  elixir: number;
  darkElixir: number;
  gems: number;
  nowMs: number;
  onStartResearch: (kind: 'troop' | 'spell', type: TroopType | SpellType) => void;
  onFinishResearchWithGems: () => void;
  onClose: () => void;
}

export function LaboratoryDrawer({
  buildings,
  troopLevels,
  spellLevels,
  activeResearch,
  elixir,
  darkElixir,
  gems,
  nowMs,
  onStartResearch,
  onFinishResearchWithGems,
  onClose,
}: LaboratoryDrawerProps) {
  const [tab, setTab] = useState<'troops' | 'spells'>('troops');
  const thLevel = getTownHallLevel(buildings);
  const labLevel = getLaboratoryLevel(buildings);
  const labBuilding = buildings.find((b) => b.type === 'laboratory');
  const labUnderConstruction = Boolean(labBuilding?.buildEndsAt);
  const speedMult = getLaboratorySpeedMultiplier(buildings);
  const maxUpgradeLv = labLevel === 0 ? 1 : Math.min(5, Math.min(thLevel, labLevel + 2));

  const activeRemSec = activeResearch ? Math.max(0, (activeResearch.endsAt - nowMs) / 1000) : 0;
  const activeTotalSec = activeResearch
    ? Math.max(1, (activeResearch.endsAt - activeResearch.startedAt) / 1000)
    : 1;
  const activeProgressPct = activeResearch
    ? Math.min(100, Math.max(0, ((activeTotalSec - activeRemSec) / activeTotalSec) * 100))
    : 0;
  const gemFinishCost = getGemCostForSeconds(activeRemSec);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-neutral-900 border border-sky-400/25 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10 bg-gradient-to-r from-sky-950/60 via-neutral-900 to-fuchsia-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
              <Microscope className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">Laboratoriya</h2>
              <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
                {labLevel > 0
                  ? `Sv. ${labLevel} · Sürət: ×${speedMult.toFixed(2)} · Maks. Tədqiqat: Sv. ${maxUpgradeLv}`
                  : 'İnşaat Dükanından Laboratoriya tikməlisən'}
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

        {/* Active Research Progress */}
        {activeResearch && (
          <div className="px-5 py-3.5 bg-sky-500/12 border-b border-sky-400/25">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-neutral-950/70 border border-sky-400/40 p-1 flex items-center justify-center shrink-0">
                  {activeResearch.kind === 'troop' ? (
                    <TroopSprite type={activeResearch.type as TroopType} />
                  ) : activeResearch.type === 'jump' ? (
                    <MoveUpRight
                      className="w-6 h-6"
                      style={{ color: SPELL_DEFS[activeResearch.type as SpellType].color }}
                    />
                  ) : activeResearch.type === 'haste' ? (
                    <Wind
                      className="w-6 h-6"
                      style={{ color: SPELL_DEFS[activeResearch.type as SpellType].color }}
                    />
                  ) : (
                    <FlaskConical
                      className="w-6 h-6"
                      style={{ color: SPELL_DEFS[activeResearch.type as SpellType].color }}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-sky-300">Tədqiqat davam edir</div>
                  <div className="font-display text-sm font-bold text-white truncate tabular-nums">
                    {activeResearch.kind === 'troop'
                      ? `${TROOP_DEFS[activeResearch.type as TroopType].name} → Sv. ${(troopLevels[activeResearch.type as TroopType] || 1) + 1}`
                      : `${SPELL_DEFS[activeResearch.type as SpellType].name} → Sv. ${(spellLevels[activeResearch.type as SpellType] || 1) + 1}`}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-amber-300 tabular-nums">
                  {formatDuration(activeRemSec)} qaldı
                </span>
                <button
                  type="button"
                  disabled={gems < gemFinishCost}
                  onClick={onFinishResearchWithGems}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold tabular-nums ${
                    gems >= gemFinishCost
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 cursor-pointer'
                      : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                  }`}
                >
                  <Gem className="w-3.5 h-3.5" />
                  Bitir ({gemFinishCost})
                </button>
              </div>
            </div>
            <div className="h-2 rounded-full bg-neutral-800 overflow-hidden mt-2.5">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-fuchsia-400 transition-all duration-300"
                style={{ width: `${activeProgressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-white/10">
          <button
            type="button"
            onClick={() => setTab('troops')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'troops' ? 'bg-sky-400 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            Əsgərlər ({TROOP_ORDER.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('spells')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'spells' ? 'bg-fuchsia-400 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            İksirlər ({SPELL_ORDER.length})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-5">
          {labLevel === 0 ? (
            <div className="rounded-2xl bg-neutral-800/70 border border-white/10 p-6 text-center space-y-2">
              <Microscope className="w-10 h-10 text-sky-400 mx-auto" />
              <h3 className="font-display text-base font-bold text-white">Laboratoriya tikilməyib</h3>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                Əsgərləri və iksirləri tədqiq etmək üçün əvvəlcə İnşaat Dükanından Laboratoriya inşa et.
              </p>
            </div>
          ) : tab === 'troops' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {TROOP_ORDER.map((type) => {
                const def = TROOP_DEFS[type];
                const lv = troopLevels[type] || 1;
                const curr = getTroopScaledStats(type, lv);
                const next = getTroopScaledStats(type, lv + 1);
                const thLocked = thLevel < def.unlockTH;
                const maxed = lv >= 5;
                const capBlocked = !maxed && lv >= maxUpgradeLv;
                const canAfford = curr.isDark ? darkElixir >= curr.upgradeCost : elixir >= curr.upgradeCost;
                const effectiveTime = Math.max(2, Math.round(curr.researchTimeSec / speedMult));
                const isThisResearching = activeResearch?.kind === 'troop' && activeResearch.type === type;
                const canStart =
                  !thLocked && !maxed && !capBlocked && !activeResearch && !labUnderConstruction && canAfford;

                return (
                  <div
                    key={type}
                    className={`rounded-xl border p-3.5 flex flex-col gap-2.5 ${
                      isThisResearching
                        ? 'bg-sky-500/15 border-sky-400/50'
                        : thLocked
                        ? 'bg-neutral-900/50 border-white/5 opacity-60'
                        : 'bg-neutral-800/75 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-white/10 p-1 shrink-0">
                        <TroopSprite type={type} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-white truncate">{def.name}</span>
                          <span className="text-[11px] font-bold text-amber-300 tabular-nums shrink-0">
                            Sv. {lv}/5
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-300 tabular-nums mt-0.5">
                          HP: {curr.hp} {!maxed && <span className="text-emerald-300 font-bold">→ {next.hp}</span>}
                        </div>
                        <div className="text-[11px] text-neutral-300 tabular-nums">
                          Zərər: {curr.damage} {!maxed && <span className="text-amber-300 font-bold">→ {next.damage}</span>}
                        </div>
                      </div>
                    </div>

                    {thLocked ? (
                      <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-800 text-neutral-400 text-xs font-semibold">
                        <Lock className="w-3.5 h-3.5" />
                        TH {def.unlockTH} lazımdır
                      </div>
                    ) : maxed ? (
                      <span className="text-xs font-bold text-emerald-300 text-center py-2">Maksimum səviyyə</span>
                    ) : capBlocked ? (
                      <span className="text-[11px] text-neutral-400 text-center py-2">
                        Laboratoriya və ya TH səviyyəsini artır
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canStart}
                        onClick={() => onStartResearch('troop', type)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold tabular-nums ${
                          canStart
                            ? curr.isDark
                              ? 'bg-purple-500 hover:bg-purple-400 text-white cursor-pointer'
                              : 'bg-sky-400 hover:bg-sky-300 text-neutral-950 cursor-pointer'
                            : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                        }`}
                      >
                        <ArrowUpCircle className="w-3.5 h-3.5" />
                        {curr.isDark ? <Flame className="w-3 h-3" /> : <Droplet className="w-3 h-3" />}
                        {formatNumber(curr.upgradeCost)}
                        <span className="opacity-75 flex items-center gap-0.5 ml-1">
                          <Clock className="w-3 h-3" />
                          {formatDuration(effectiveTime)}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {SPELL_ORDER.map((type) => {
                const def = SPELL_DEFS[type];
                const lv = spellLevels[type] || 1;
                const curr = getSpellScaledStats(type, lv);
                const next = getSpellScaledStats(type, lv + 1);
                const thLocked = thLevel < def.unlockTH;
                const maxed = lv >= 5;
                const capBlocked = !maxed && lv >= maxUpgradeLv;
                const canAfford = elixir >= curr.upgradeCost;
                const effectiveTime = Math.max(2, Math.round(curr.researchTimeSec / speedMult));
                const isThisResearching = activeResearch?.kind === 'spell' && activeResearch.type === type;
                const canStart =
                  !thLocked && !maxed && !capBlocked && !activeResearch && !labUnderConstruction && canAfford;

                return (
                  <div
                    key={type}
                    className={`rounded-xl border p-3.5 flex flex-col gap-2.5 ${
                      isThisResearching
                        ? 'bg-fuchsia-500/15 border-fuchsia-400/50'
                        : thLocked
                        ? 'bg-neutral-900/50 border-white/5 opacity-60'
                        : 'bg-neutral-800/75 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl border border-white/15 flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${def.color}28` }}
                      >
                        {type === 'lightning' ? (
                          <Zap className="w-6 h-6" style={{ color: def.color }} />
                        ) : type === 'heal' ? (
                          <Sparkles className="w-6 h-6" style={{ color: def.color }} />
                        ) : type === 'freeze' ? (
                          <Snowflake className="w-6 h-6" style={{ color: def.color }} />
                        ) : type === 'poison' ? (
                          <Skull className="w-6 h-6" style={{ color: def.color }} />
                        ) : type === 'jump' ? (
                          <MoveUpRight className="w-6 h-6" style={{ color: def.color }} />
                        ) : type === 'haste' ? (
                          <Wind className="w-6 h-6" style={{ color: def.color }} />
                        ) : (
                          <FlaskConical className="w-6 h-6" style={{ color: def.color }} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-white truncate">{def.name}</span>
                          <span className="text-[11px] font-bold text-fuchsia-300 tabular-nums shrink-0">
                            Sv. {lv}/5
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-300 tabular-nums mt-0.5">
                          İndi: <span className="font-semibold text-white">{curr.powerLabel}</span>
                        </div>
                        {!maxed && (
                          <div className="text-[11px] text-emerald-300 font-bold tabular-nums">
                            Sonra: {next.powerLabel}
                          </div>
                        )}
                      </div>
                    </div>

                    {thLocked ? (
                      <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-800 text-neutral-400 text-xs font-semibold">
                        <Lock className="w-3.5 h-3.5" />
                        TH {def.unlockTH} lazımdır
                      </div>
                    ) : maxed ? (
                      <span className="text-xs font-bold text-emerald-300 text-center py-2">Maksimum səviyyə</span>
                    ) : capBlocked ? (
                      <span className="text-[11px] text-neutral-400 text-center py-2">
                        Laboratoriya və ya TH səviyyəsini artır
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canStart}
                        onClick={() => onStartResearch('spell', type)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold tabular-nums ${
                          canStart
                            ? 'bg-fuchsia-400 hover:bg-fuchsia-300 text-neutral-950 cursor-pointer'
                            : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                        }`}
                      >
                        <ArrowUpCircle className="w-3.5 h-3.5" />
                        <Droplet className="w-3 h-3" />
                        {formatNumber(curr.upgradeCost)}
                        <span className="opacity-75 flex items-center gap-0.5 ml-1">
                          <Clock className="w-3 h-3" />
                          {formatDuration(effectiveTime)}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
