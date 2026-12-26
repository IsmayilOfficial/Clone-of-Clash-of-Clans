import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpCircle,
  Clock,
  Droplet,
  Flame,
  FlaskConical,
  Gem,
  Hammer,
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
  getActiveSuperTroopTypes,
  getGemCostForSeconds,
  getLaboratoryLevel,
  getLaboratorySpeedMultiplier,
  getSiegeScaledStats,
  getSpellScaledStats,
  getTownHallLevel,
  getTroopScaledStats,
  getWorkshopLevel,
  isSuperTroopActive,
  MAX_ACTIVE_SUPER_TROOPS,
  SIEGE_DEFS,
  SIEGE_ORDER,
  SPELL_DEFS,
  SPELL_ORDER,
  SUPER_TROOP_DEFS,
  SUPER_TROOP_DURATION_SEC,
  TROOP_DEFS,
  TROOP_ORDER,
} from '../../game/config';
import type {
  ArmyCounts,
  BuildingInstance,
  ResearchItem,
  SiegeLevels,
  SiegeMachineType,
  SpellLevels,
  SpellType,
  SuperTroopBoosts,
  TroopLevels,
  TroopType,
} from '../../game/types';
import { TroopSprite } from '../sprites/TroopSprite';

interface LaboratoryDrawerProps {
  buildings: BuildingInstance[];
  troopLevels: TroopLevels;
  spellLevels: SpellLevels;
  siegeLevels?: SiegeLevels;
  army: ArmyCounts;
  activeResearch: ResearchItem | null;
  superTroopBoosts?: SuperTroopBoosts;
  elixir: number;
  darkElixir: number;
  gems: number;
  nowMs: number;
  onStartResearch: (kind: 'troop' | 'spell' | 'siege', type: TroopType | SpellType | SiegeMachineType) => void;
  onFinishResearchWithGems: () => void;
  onActivateSuperTroop: (type: TroopType) => void;
  onDeactivateSuperTroop: (type: TroopType) => void;
  onClose: () => void;
}

export function LaboratoryDrawer({
  buildings,
  troopLevels,
  spellLevels,
  siegeLevels,
  army,
  activeResearch,
  superTroopBoosts,
  elixir,
  darkElixir,
  gems,
  nowMs,
  onStartResearch,
  onFinishResearchWithGems,
  onActivateSuperTroop,
  onDeactivateSuperTroop,
  onClose,
}: LaboratoryDrawerProps) {
  const [tab, setTab] = useState<'troops' | 'spells' | 'siege' | 'super'>('troops');
  const workshopLevel = getWorkshopLevel(buildings);
  const thLevel = getTownHallLevel(buildings);
  const labLevel = getLaboratoryLevel(buildings);
  const labBuilding = buildings.find((b) => b.type === 'laboratory');
  const labUnderConstruction = Boolean(labBuilding?.buildEndsAt);
  const speedMult = getLaboratorySpeedMultiplier(buildings);
  const maxUpgradeLv = labLevel === 0 ? 1 : Math.min(5, Math.min(thLevel, labLevel + 2));

  const activeSuperTypes = getActiveSuperTroopTypes(superTroopBoosts, nowMs);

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
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-950/60 border border-purple-400/30 text-xs font-bold text-purple-200 tabular-nums">
              <Flame className="w-3.5 h-3.5 text-purple-400" />
              {formatNumber(darkElixir)}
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
        </div>

        {/* Active Research Progress */}
        {activeResearch && (
          <div className="px-5 py-3.5 bg-sky-500/12 border-b border-sky-400/25">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-neutral-950/70 border border-sky-400/40 p-1 flex items-center justify-center shrink-0">
                  {activeResearch.kind === 'troop' ? (
                    <TroopSprite type={activeResearch.type as TroopType} />
                  ) : activeResearch.kind === 'siege' ? (
                    <TroopSprite type={activeResearch.type as SiegeMachineType} />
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
                      : activeResearch.kind === 'siege'
                      ? `${SIEGE_DEFS[activeResearch.type as SiegeMachineType].name} → Sv. ${(siegeLevels?.[activeResearch.type as SiegeMachineType] || 1) + 1}`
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

        {/* Active Super Troops Bar */}
        {activeSuperTypes.length > 0 && (
          <div className="px-5 py-2.5 bg-gradient-to-r from-amber-500/15 via-fuchsia-500/10 to-amber-500/10 border-b border-amber-400/25 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
              <Zap className="w-4 h-4 text-amber-400" />
              Aktiv Super Qoşunlar ({activeSuperTypes.length}/{MAX_ACTIVE_SUPER_TROOPS}):
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeSuperTypes.map((st) => {
                const remSec = Math.max(0, ((superTroopBoosts?.[st] ?? nowMs) - nowMs) / 1000);
                return (
                  <div
                    key={st}
                    className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-neutral-950/80 border border-amber-400/40 text-xs"
                  >
                    <div className="w-5 h-5 shrink-0">
                      <TroopSprite type={st} isSuper />
                    </div>
                    <span className="font-bold text-white">{SUPER_TROOP_DEFS[st].superName}</span>
                    <span className="text-[11px] font-bold text-amber-300 tabular-nums">
                      {formatDuration(remSec)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeactivateSuperTroop(st)}
                      className="text-[10px] font-bold text-rose-300 hover:text-rose-200 px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/25 cursor-pointer"
                    >
                      Dayandır
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-white/10 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('troops')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
              tab === 'troops' ? 'bg-sky-400 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            Əsgərlər ({TROOP_ORDER.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('spells')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
              tab === 'spells' ? 'bg-fuchsia-400 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            İksirlər ({SPELL_ORDER.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('siege')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
              tab === 'siege' ? 'bg-orange-400 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            Mühasirə ({SIEGE_ORDER.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('super')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer ${
              tab === 'super'
                ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-neutral-950 shadow-md'
                : 'bg-amber-500/15 border border-amber-400/35 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Super Qoşunlar ({activeSuperTypes.length}/{MAX_ACTIVE_SUPER_TROOPS})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-5">
          {labLevel === 0 ? (
            <div className="rounded-2xl bg-neutral-800/70 border border-white/10 p-6 text-center space-y-2">
              <Microscope className="w-10 h-10 text-sky-400 mx-auto" />
              <h3 className="font-display text-base font-bold text-white">Laboratoriya tikilməyib</h3>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                Əsgərləri, iksirləri və Super Qoşun çevirməsini açmaq üçün əvvəlcə İnşaat Dükanından Laboratoriya inşa et.
              </p>
            </div>
          ) : tab === 'troops' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {TROOP_ORDER.map((type) => {
                const def = TROOP_DEFS[type];
                const lv = troopLevels[type] || 1;
                const isSuper = isSuperTroopActive(superTroopBoosts, type, nowMs);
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
                        : isSuper
                        ? 'bg-gradient-to-br from-amber-500/12 to-neutral-800/80 border-amber-400/45'
                        : thLocked
                        ? 'bg-neutral-900/50 border-white/5 opacity-60'
                        : 'bg-neutral-800/75 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-white/10 p-1 shrink-0">
                        <TroopSprite type={type} isSuper={isSuper} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-white truncate">
                            {isSuper ? SUPER_TROOP_DEFS[type].superName : def.name}
                          </span>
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
          ) : tab === 'spells' ? (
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
          ) : tab === 'siege' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {SIEGE_ORDER.map((type) => {
                const def = SIEGE_DEFS[type];
                const lv = siegeLevels?.[type] || 1;
                const curr = getSiegeScaledStats(type, lv);
                const next = getSiegeScaledStats(type, lv + 1);
                const wsLocked = workshopLevel < def.unlockWorkshopLevel;
                const maxed = lv >= 4;
                const capBlocked = !maxed && lv >= Math.min(4, maxUpgradeLv);
                const canAfford = elixir >= curr.upgradeCost;
                const effectiveTime = Math.max(2, Math.round(curr.researchTimeSec / speedMult));
                const isThisResearching = activeResearch?.kind === 'siege' && activeResearch.type === type;
                const canStart =
                  !wsLocked && !maxed && !capBlocked && !activeResearch && !labUnderConstruction && canAfford;

                return (
                  <div
                    key={type}
                    className={`rounded-xl border p-3.5 flex flex-col gap-2.5 ${
                      isThisResearching
                        ? 'bg-orange-500/15 border-orange-400/50'
                        : wsLocked
                        ? 'bg-neutral-900/50 border-white/5 opacity-60'
                        : 'bg-neutral-800/75 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-neutral-950/75 border border-white/10 p-1 shrink-0">
                        <TroopSprite type={type} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-white truncate">{def.name}</span>
                          <span className="text-[11px] font-bold text-orange-300 tabular-nums shrink-0">
                            Sv. {lv}/4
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

                    {wsLocked ? (
                      <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-800 text-neutral-400 text-xs font-semibold">
                        <Lock className="w-3.5 h-3.5" />
                        Emalatxana Sv. {def.unlockWorkshopLevel} lazımdır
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
                        onClick={() => onStartResearch('siege', type)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold tabular-nums ${
                          canStart
                            ? 'bg-orange-400 hover:bg-orange-300 text-neutral-950 cursor-pointer'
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
          ) : (
            <div className="space-y-4">
              {/* Super Troop Intro Banner */}
              <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-fuchsia-500/12 to-purple-500/15 border border-amber-400/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-amber-200">
                      Super Qoşun Çevirməsi · {Math.round(SUPER_TROOP_DURATION_SEC / 60)} Dəqiqə Elit Gücləndirmə
                    </div>
                    <p className="text-[11px] text-neutral-300 mt-0.5">
                      Aktivləşdirildikdə həmin növ bütün hazır əsgərlər və yeni hazırlanan qoşunlar avtomatik Super versiyaya çevrilir. Eyni anda maks. {MAX_ACTIVE_SUPER_TROOPS} növ aktiv olur.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
                  <span className="px-2.5 py-1 rounded-lg bg-neutral-950/70 border border-amber-400/30 text-amber-300">
                    Slot: {activeSuperTypes.length}/{MAX_ACTIVE_SUPER_TROOPS}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-purple-950/80 border border-purple-400/30 text-purple-200 inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-purple-400" />
                    {formatNumber(darkElixir)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {TROOP_ORDER.map((type) => {
                  const baseDef = TROOP_DEFS[type];
                  const superDef = SUPER_TROOP_DEFS[type];
                  const lv = troopLevels[type] || 1;
                  const regStats = getTroopScaledStats(type, lv, false);
                  const supStats = getTroopScaledStats(type, lv, true);
                  const thLocked = thLevel < baseDef.unlockTH;
                  const levelLocked = !thLocked && lv < superDef.minLevel;
                  const isActive = isSuperTroopActive(superTroopBoosts, type, nowMs);
                  const remSec = isActive
                    ? Math.max(0, ((superTroopBoosts?.[type] ?? nowMs) - nowMs) / 1000)
                    : 0;
                  const slotsFull = !isActive && activeSuperTypes.length >= MAX_ACTIVE_SUPER_TROOPS;
                  const canAfford = darkElixir >= superDef.darkElixirCost;
                  const readyCount = army[type] || 0;
                  const canActivate =
                    !thLocked && !levelLocked && !labUnderConstruction && !slotsFull && canAfford;

                  return (
                    <div
                      key={type}
                      className={`rounded-xl border p-3.5 flex flex-col gap-2.5 transition-all ${
                        isActive
                          ? 'bg-gradient-to-br from-amber-500/20 via-neutral-900 to-fuchsia-500/15 border-amber-400/60 shadow-lg shadow-amber-500/10'
                          : thLocked || levelLocked
                          ? 'bg-neutral-900/55 border-white/5 opacity-70'
                          : 'bg-neutral-800/80 border-white/10 hover:border-amber-400/40'
                      }`}
                    >
                      {/* Transformation Preview Header */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-10 h-10 rounded-lg bg-neutral-950/70 border border-white/10 p-1">
                            <TroopSprite type={type} />
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <div
                            className="w-12 h-12 rounded-xl border p-1"
                            style={{
                              backgroundColor: `${superDef.glowColor}1f`,
                              borderColor: `${superDef.accentColor}66`,
                            }}
                          >
                            <TroopSprite type={type} isSuper />
                          </div>
                        </div>

                        <div className="text-right">
                          {isActive ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/50 text-[10px] font-extrabold text-amber-200 tabular-nums">
                              <Clock className="w-3 h-3" />
                              {formatDuration(remSec)}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-bold text-neutral-300 tabular-nums">
                              Hazır: {readyCount}
                            </span>
                          )}
                          <div className="text-[10px] text-neutral-400 mt-1 tabular-nums">
                            {baseDef.name} Sv.{lv}
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-extrabold text-white truncate">
                            {superDef.superName}
                          </h3>
                          <span
                            className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-white/5 shrink-0"
                            style={{ color: superDef.accentColor }}
                          >
                            {superDef.abilityName}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-300 leading-snug mt-1">
                          {superDef.shortDesc}
                        </p>
                      </div>

                      {/* Stat Boost Comparison */}
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] tabular-nums pt-2 border-t border-white/10">
                        <div className="rounded-lg bg-neutral-950/60 px-2 py-1">
                          <span className="text-neutral-400">Can: </span>
                          <span className="text-neutral-300">{regStats.hp}</span>
                          <span className="text-emerald-300 font-bold"> → {supStats.hp}</span>
                        </div>
                        <div className="rounded-lg bg-neutral-950/60 px-2 py-1">
                          <span className="text-neutral-400">Zərər: </span>
                          <span className="text-neutral-300">{regStats.damage}</span>
                          <span className="text-amber-300 font-bold"> → {supStats.damage}</span>
                        </div>
                      </div>

                      {/* Action */}
                      {thLocked ? (
                        <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-800 text-neutral-400 text-xs font-semibold">
                          <Lock className="w-3.5 h-3.5" />
                          TH {baseDef.unlockTH} lazımdır
                        </div>
                      ) : levelLocked ? (
                        <button
                          type="button"
                          onClick={() => setTab('troops')}
                          className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-200 text-xs font-bold cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          {baseDef.name} Sv. {superDef.minLevel} lazımdır →
                        </button>
                      ) : isActive ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!canAfford || labUnderConstruction}
                            onClick={() => onActivateSuperTroop(type)}
                            className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-extrabold tabular-nums ${
                              canAfford && !labUnderConstruction
                                ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950 cursor-pointer'
                                : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                            }`}
                          >
                            <Flame className="w-3 h-3" />
                            Uzat ({superDef.darkElixirCost})
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeactivateSuperTroop(type)}
                            className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-xs font-bold cursor-pointer"
                          >
                            Dayandır
                          </button>
                        </div>
                      ) : slotsFull ? (
                        <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-800 text-amber-200/80 text-xs font-semibold">
                          2/2 Super slotu doludur
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!canActivate}
                          onClick={() => onActivateSuperTroop(type)}
                          className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold tabular-nums ${
                            canActivate
                              ? 'bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-110 text-neutral-950 cursor-pointer shadow-md'
                              : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                          }`}
                        >
                          <Zap className="w-3.5 h-3.5" />
                          Superə Çevir ·
                          <Flame className="w-3 h-3" />
                          {superDef.darkElixirCost}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
