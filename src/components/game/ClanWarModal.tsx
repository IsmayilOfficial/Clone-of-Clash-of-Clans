import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  Droplet,
  Eye,
  FlaskConical,
  Gem,
  Hammer,
  History,
  Map as MapIcon,
  Medal,
  Search,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Swords,
  TrendingUp,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  formatDuration,
  formatNumber,
  getArmyCapacity,
  getArmyUsed,
  getClanCastleCapacity,
  getClanCastleHousingUsed,
  getClanCastleLevel,
  getTownHallLevel,
  MAGIC_ITEM_DEFS,
  MAX_MAGIC_ITEM_STACK,
} from '../../game/config';
import {
  getLeagueForTrophies,
  RIVAL_CLANS,
  WAR_MEDAL_SHOP,
  type MedalShopItem,
} from '../../game/warLeague';
import type { GameState, WarTargetSlot } from '../../game/types';
import { WarBaseInspector, WarBaseMiniMap } from './WarBasePreview';

interface ClanWarModalProps {
  state: GameState;
  nowMs: number;
  onStartMatchmaking: () => void;
  onFinishMatchmaking: () => void;
  onStartWarBattle: () => void;
  onAttackSlot: (slot: WarTargetSlot) => void;
  onClaimWarRewards: () => void;
  onBuyMedalItem: (item: MedalShopItem) => void;
  onOpenClanCastle: () => void;
  onOpenTrainDrawer: () => void;
  onClose: () => void;
}

export function ClanWarModal({
  state,
  nowMs,
  onStartMatchmaking,
  onFinishMatchmaking,
  onStartWarBattle,
  onAttackSlot,
  onClaimWarRewards,
  onBuyMedalItem,
  onOpenClanCastle,
  onOpenTrainDrawer,
  onClose,
}: ClanWarModalProps) {
  const [tab, setTab] = useState<'war' | 'shop' | 'history'>('war');
  const [scanIdx, setScanIdx] = useState(0);
  const [inspectSlotId, setInspectSlotId] = useState<string | null>(null);
  const [showWarMap, setShowWarMap] = useState(true);
  const finishRef = useRef(onFinishMatchmaking);

  useEffect(() => {
    finishRef.current = onFinishMatchmaking;
  }, [onFinishMatchmaking]);

  const war = state.warLeague;
  const thLevel = getTownHallLevel(state.buildings);
  const league = getLeagueForTrophies(state.trophies);
  const hasBuildersBusy = state.buildings.some((b) => b.buildEndsAt !== null);
  const armyCap = getArmyCapacity(state.buildings);
  const armyUsed = getArmyUsed(state.army);
  const armyQueued = getArmyUsed(state.army, state.trainingQueue) - armyUsed;
  const ccLevel = getClanCastleLevel(state.buildings);
  const ccCap = getClanCastleCapacity(state.buildings);
  const ccUsed = getClanCastleHousingUsed(state.clanCastleReinforcements.troops);
  const prepSecondsLeft =
    war.status === 'prep' && war.prepEndsAt ? Math.max(0, Math.ceil((war.prepEndsAt - nowMs) / 1000)) : 0;

  // Matchmaking scan animation
  useEffect(() => {
    if (war.status !== 'matching') return;
    const cycle = window.setInterval(() => {
      setScanIdx((i) => (i + 1) % RIVAL_CLANS.length);
    }, 180);
    const done = window.setTimeout(() => {
      finishRef.current();
    }, 1650);
    return () => {
      window.clearInterval(cycle);
      window.clearTimeout(done);
    };
  }, [war.status]);

  const scanningClan = RIVAL_CLANS[scanIdx];

  const renderShopIcon = (item: MedalShopItem) => {
    switch (item.id) {
      case 'gold_bag':
        return <Coins className="w-6 h-6" style={{ color: item.accent }} />;
      case 'elixir_jar':
        return <Droplet className="w-6 h-6" style={{ color: item.accent }} />;
      case 'spell_pack':
        return <FlaskConical className="w-6 h-6" style={{ color: item.accent }} />;
      case 'gem_chest':
        return <Gem className="w-6 h-6" style={{ color: item.accent }} />;
      case 'builder_hammer':
        return <Hammer className="w-6 h-6" style={{ color: item.accent }} />;
      case 'king_hammer':
        return <Crown className="w-6 h-6" style={{ color: item.accent }} />;
      case 'book_of_building':
        return <BookOpen className="w-6 h-6" style={{ color: item.accent }} />;
      case 'training_potion':
        return <Zap className="w-6 h-6" style={{ color: item.accent }} />;
      case 'resource_potion':
        return <TrendingUp className="w-6 h-6" style={{ color: item.accent }} />;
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
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold text-white">Klan Müharibə Liqası</h2>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-neutral-400 mt-0.5 tabular-nums">
              <span className="font-semibold" style={{ color: league.color }}>
                {league.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>Mövsüm {war.seasonNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300 font-bold inline-flex items-center gap-1">
                <Medal className="w-3.5 h-3.5" />
                {formatNumber(state.warMedals)} medal
              </span>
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

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-white/10 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('war')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'war' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            Müharibə
          </button>
          <button
            type="button"
            onClick={() => setTab('shop')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'shop' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Medal Dükanı ({state.warMedals})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'history' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Tarixçə ({war.history.length})
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-4">
          {tab === 'war' && (
            <>
              {/* IDLE STATE */}
              {war.status === 'idle' && (
                <div className="rounded-2xl bg-neutral-800/75 border border-white/10 p-6 text-center space-y-5">
                  <div
                    className="w-16 h-16 mx-auto rounded-2xl border border-white/20 flex items-center justify-center shadow-lg"
                    style={{ backgroundColor: `${league.color}25` }}
                  >
                    <Shield className="w-9 h-9" style={{ color: league.color }} />
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-white">
                      {league.name}
                    </h3>
                    <p className="text-sm text-neutral-300 max-w-md mx-auto mt-1.5 leading-relaxed">
                      Gücünə uyğun rəqib klanla qarşılaş. 3 müharibə bazasına hücum edib ulduz topla, qalib gələrək müharibə medalı və böyük bonus qənimət qazan.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto py-3.5 border-y border-white/10 text-xs tabular-nums">
                    <div>
                      <div className="text-neutral-400">Qələbə medalı</div>
                      <div className="font-display text-lg font-bold text-amber-300">
                        {league.baseMedalsWin}+
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-400">Bonus Qızıl</div>
                      <div className="font-display text-lg font-bold text-amber-200">
                        {formatNumber(league.bonusGoldWin)}
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-400">Bonus Eliksir</div>
                      <div className="font-display text-lg font-bold text-fuchsia-300">
                        {formatNumber(league.bonusElixirWin)}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-neutral-400 tabular-nums">
                    Town Hall {thLevel} · {state.trophies} kubok · Sənin Klanın: Azərbaycan Ocağı
                  </div>

                  <button
                    type="button"
                    onClick={onStartMatchmaking}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:brightness-110 text-white text-sm font-extrabold shadow-lg cursor-pointer transition-transform active:scale-95"
                  >
                    <Search className="w-4 h-4" />
                    Rəqib Klan Axtar
                  </button>
                </div>
              )}

              {/* MATCHING STATE */}
              {war.status === 'matching' && (
                <div className="rounded-2xl bg-neutral-800/80 border border-amber-400/30 p-10 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full border-4 border-amber-400/30 border-t-amber-400 animate-spin" />
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">Rəqib klan axtarılır...</h3>
                    <p className="text-xs text-neutral-400 mt-1">{league.name} · Uyğun güc dərəcəsi seçilir</p>
                  </div>
                  <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-neutral-900 border border-white/10 text-sm font-bold text-white">
                    <Shield className="w-4 h-4" style={{ color: scanningClan.color }} />
                    <span>{scanningClan.name}</span>
                    <span className="text-xs text-neutral-400 font-normal">{scanningClan.tag}</span>
                  </div>
                </div>
              )}

              {/* PREP, ACTIVE OR COMPLETED WAR */}
              {(war.status === 'prep' || war.status === 'active' || war.status === 'completed') && war.rivalClan && (
                <>
                  {/* Clan Versus Scoreboard */}
                  <div className="rounded-2xl bg-neutral-800/85 border border-white/10 p-4 space-y-3">
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                          <Shield className="w-5 h-5 text-emerald-300" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-sm font-bold text-white truncate">Azərbaycan Ocağı</div>
                          <div className="text-[11px] text-neutral-400 tabular-nums">TH {thLevel} · #AZE01</div>
                        </div>
                      </div>

                      <div className="text-center px-3">
                        <div className="flex items-center justify-center gap-2 font-display text-2xl sm:text-3xl font-extrabold tabular-nums">
                          <span className="text-emerald-300">{war.playerStars}</span>
                          <span className="text-neutral-500 text-lg">—</span>
                          <span className="text-rose-300">{war.rivalStars}</span>
                        </div>
                        <div
                          className={`text-[11px] tabular-nums font-semibold ${
                            war.status === 'prep' ? 'text-amber-300' : 'text-neutral-400'
                          }`}
                        >
                          {war.status === 'prep'
                            ? `Hazırlıq · ${formatDuration(prepSecondsLeft)}`
                            : war.status === 'active'
                            ? `Hücum qalıb: ${war.attacksLeft}/3`
                            : 'Müharibə bitdi'}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2.5 min-w-0 text-right">
                        <div className="min-w-0">
                          <div className="font-display text-sm font-bold text-white truncate">{war.rivalClan.name}</div>
                          <div className="text-[11px] text-neutral-400 tabular-nums inline-flex items-center gap-1 justify-end">
                            <Users className="w-3 h-3" />
                            {war.rivalClan.members} · {war.rivalClan.tag}
                          </div>
                        </div>
                        <div
                          className="w-10 h-10 rounded-xl border border-white/20 flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${war.rivalClan.color}30` }}
                        >
                          <Shield className="w-5 h-5" style={{ color: war.rivalClan.color }} />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/10">
                      <span className="text-[11px] text-neutral-400">
                        {war.status === 'prep'
                          ? 'Kəşfiyyat mərhələsi: rəqib bazaların quruluşunu və müdafiə məsafələrini yoxla.'
                          : war.status === 'active'
                          ? 'Döyüş Günü aktivdir — istənilən bazanı incələyib hücuma keç.'
                          : 'Müharibə tamamlandı — bazalara və nəticələrə baxa bilərsən.'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowWarMap((v) => !v)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          showWarMap
                            ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                            : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                        }`}
                      >
                        <MapIcon className="w-3.5 h-3.5" />
                        {showWarMap ? 'Xəritəni gizlət' : 'Müharibə Xəritəsi'}
                      </button>
                    </div>
                  </div>

                  {/* PREP PHASE BANNER */}
                  {war.status === 'prep' && (
                    <div className="rounded-2xl bg-gradient-to-br from-amber-500/15 via-neutral-800/90 to-sky-500/10 border border-amber-400/35 p-4 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                            <Clock className="w-5 h-5 text-amber-300" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-display text-base font-extrabold text-white">
                                Hazırlıq Günü
                              </h3>
                              <span className="text-xs font-extrabold text-amber-300 tabular-nums px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/30">
                                {formatDuration(prepSecondsLeft)}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-300 mt-0.5">
                              Döyüş başlamazdan əvvəl ordunu tamamla, klan dəstəyi al və rəqib bazaları kəşf et.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={onStartWarBattle}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold shadow-lg cursor-pointer transition-transform active:scale-95 shrink-0"
                        >
                          <Swords className="w-3.5 h-3.5" />
                          Döyüş Gününə Keç
                        </button>
                      </div>

                      {/* Readiness Checklist Shortcuts */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={onOpenTrainDrawer}
                          className="flex items-center justify-between gap-3 rounded-xl bg-neutral-900/80 hover:bg-neutral-900 border border-white/10 hover:border-amber-400/40 px-3.5 py-2.5 text-left cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Swords
                              className={`w-4 h-4 shrink-0 ${
                                armyUsed >= Math.max(1, Math.floor(armyCap * 0.75))
                                  ? 'text-emerald-400'
                                  : 'text-amber-300'
                              }`}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white">Ordu hazırlığı</div>
                              <div className="text-[11px] text-neutral-400 tabular-nums">
                                {armyUsed}/{armyCap} hazır
                                {armyQueued > 0 ? ` · +${armyQueued} növbədə` : ''}
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] font-bold text-amber-300 shrink-0">
                            Orduya bax →
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={onOpenClanCastle}
                          className="flex items-center justify-between gap-3 rounded-xl bg-neutral-900/80 hover:bg-neutral-900 border border-white/10 hover:border-sky-400/40 px-3.5 py-2.5 text-left cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ShieldCheck
                              className={`w-4 h-4 shrink-0 ${
                                ccLevel > 0 && ccUsed >= ccCap ? 'text-emerald-400' : 'text-sky-300'
                              }`}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white">Klan Qəsri dəstəyi</div>
                              <div className="text-[11px] text-neutral-400 tabular-nums">
                                {ccLevel > 0 ? `${ccUsed}/${ccCap} yer dolu` : 'Klan Qəsri tikilməyib'}
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] font-bold text-sky-300 shrink-0">
                            Dəstək al →
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* WAR MAP LAYOUT PREVIEW */}
                  {showWarMap && (
                    <div className="rounded-2xl bg-neutral-950/75 border border-white/10 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-white">
                          <MapIcon className="w-4 h-4 text-amber-300" />
                          Müharibə Xəritəsi — Quruluş Önizləməsi
                        </div>
                        <span className="text-[11px] text-neutral-400">
                          Kəşf etmək üçün rəqib bazaya toxun
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-[1.05fr_auto_2fr] items-center gap-3">
                        {/* Ally Base */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span className="text-emerald-300">Sənin Kəndin</span>
                            <span className="text-neutral-400 tabular-nums">TH {thLevel}</span>
                          </div>
                          <WarBaseMiniMap buildings={state.buildings} hideTraps={false} tint="ally" />
                        </div>

                        <div className="hidden md:flex flex-col items-center justify-center gap-1 px-1 text-neutral-500">
                          <Swords className="w-5 h-5 text-amber-400/80" />
                          <span className="text-[10px] font-extrabold tracking-widest text-neutral-400">VS</span>
                        </div>

                        {/* Rival 3 Bases */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span className="text-rose-300">{war.rivalClan.name}</span>
                            <span className="text-neutral-400 tabular-nums">3 müharibə bazası</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {war.enemySlots.map((slot) => (
                              <button
                                key={`map-${slot.id}`}
                                type="button"
                                onClick={() => setInspectSlotId(slot.id)}
                                className="group text-left rounded-xl focus:outline-none cursor-pointer space-y-1"
                              >
                                <div className="relative rounded-xl overflow-hidden ring-1 ring-transparent group-hover:ring-amber-400 transition-all">
                                  <WarBaseMiniMap
                                    buildings={slot.base.buildings}
                                    hideTraps={true}
                                    tint="enemy"
                                  />
                                  <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-neutral-950/85 text-[9px] font-bold text-amber-300 tabular-nums">
                                    #{slot.slotNumber} · TH{slot.thLevel}
                                  </div>
                                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-950/90 text-[10px] font-bold text-amber-200">
                                      <Eye className="w-3 h-3" />
                                      İncələ
                                    </span>
                                  </div>
                                </div>
                                <div className="text-[10px] font-semibold text-neutral-300 truncate text-center">
                                  {slot.defenderName}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Completed Reward Banner */}
                  {war.status === 'completed' && (
                    <div
                      className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                        war.lastOutcome === 'win'
                          ? 'bg-emerald-500/15 border-emerald-400/40'
                          : war.lastOutcome === 'draw'
                          ? 'bg-amber-500/15 border-amber-400/40'
                          : 'bg-rose-500/15 border-rose-400/40'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Trophy
                            className={`w-5 h-5 ${
                              war.lastOutcome === 'win'
                                ? 'text-amber-300'
                                : war.lastOutcome === 'draw'
                                ? 'text-amber-200'
                                : 'text-rose-300'
                            }`}
                          />
                          <h3 className="font-display text-lg font-extrabold text-white">
                            {war.lastOutcome === 'win'
                              ? 'Müharibə Qələbəsi!'
                              : war.lastOutcome === 'draw'
                              ? 'Bərabər Nəticə'
                              : 'Müharibə Məğlubiyyəti'}
                          </h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums mt-1.5 text-neutral-200">
                          <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                            <Medal className="w-3.5 h-3.5" />+{war.pendingMedals} medal
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-amber-200">
                            <Coins className="w-3.5 h-3.5" />+{formatNumber(war.pendingBonusGold)} qızıl
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-fuchsia-300">
                            <Droplet className="w-3.5 h-3.5" />+{formatNumber(war.pendingBonusElixir)} eliksir
                          </span>
                          {war.pendingMagicItem && (
                            <span
                              className="inline-flex items-center gap-1 font-bold"
                              style={{ color: MAGIC_ITEM_DEFS[war.pendingMagicItem].accent }}
                            >
                              <Sparkles className="w-3.5 h-3.5" />+1 {MAGIC_ITEM_DEFS[war.pendingMagicItem].name}
                            </span>
                          )}
                        </div>
                      </div>

                      {!war.rewardsClaimed ? (
                        <button
                          type="button"
                          onClick={onClaimWarRewards}
                          className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer shadow-lg"
                        >
                          Mükafatı al
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onStartMatchmaking}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-extrabold cursor-pointer"
                        >
                          <Search className="w-3.5 h-3.5" />
                          Yeni müharibə
                        </button>
                      )}
                    </div>
                  )}

                  {/* 3 Rival War Base Slots */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {war.enemySlots.map((slot) => (
                      <div
                        key={slot.id}
                        className={`rounded-xl border p-4 flex flex-col gap-3 ${
                          slot.attacked
                            ? 'bg-neutral-900/60 border-white/10 opacity-85'
                            : 'bg-neutral-800/80 border-white/15 hover:border-amber-400/45'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-semibold text-neutral-400 tabular-nums">
                              Baza #{slot.slotNumber} · {slot.difficultyLabel}
                            </div>
                            <h4 className="font-display text-base font-bold text-white mt-0.5">
                              {slot.defenderName}
                            </h4>
                            <div className="text-xs text-amber-300 font-semibold tabular-nums">
                              Town Hall {slot.thLevel}
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`w-4 h-4 ${
                                  slot.starsEarned >= n
                                    ? 'fill-amber-400 text-amber-300'
                                    : 'text-neutral-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Compact Layout Preview */}
                        <button
                          type="button"
                          onClick={() => setInspectSlotId(slot.id)}
                          className="relative group rounded-xl overflow-hidden cursor-pointer ring-1 ring-transparent hover:ring-amber-400/70 transition-all"
                          title="Müharibə bazasını incələ"
                        >
                          <WarBaseMiniMap buildings={slot.base.buildings} hideTraps={true} tint="enemy" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-950/90 text-[11px] font-bold text-amber-200 border border-amber-400/30">
                              <Eye className="w-3.5 h-3.5" />
                              Kəşf et
                            </span>
                          </div>
                        </button>

                        <div className="flex items-center gap-3 text-xs tabular-nums text-neutral-300 pt-2 border-t border-white/10">
                          <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                            <Coins className="w-3.5 h-3.5" />
                            {formatNumber(slot.base.rewardGold)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-fuchsia-300 font-semibold">
                            <Droplet className="w-3.5 h-3.5" />
                            {formatNumber(slot.base.rewardElixir)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectSlotId(slot.id)}
                            className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-100 text-xs font-bold cursor-pointer shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            İncələ
                          </button>

                          {slot.attacked ? (
                            <div className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-800 text-emerald-300 text-xs font-semibold tabular-nums">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {slot.destructionPct}% dağıntı
                            </div>
                          ) : war.status === 'prep' ? (
                            <div className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl bg-amber-500/15 border border-amber-400/25 text-amber-300 text-xs font-semibold">
                              <Clock className="w-3.5 h-3.5" />
                              Hazırlıqda
                            </div>
                          ) : war.status === 'active' && war.attacksLeft > 0 ? (
                            <button
                              type="button"
                              onClick={() => onAttackSlot(slot)}
                              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:brightness-110 text-white text-xs font-extrabold cursor-pointer"
                            >
                              <Swords className="w-3.5 h-3.5" />
                              Hücum et
                            </button>
                          ) : (
                            <div className="flex-1 text-center py-2 text-xs text-neutral-500 font-medium">
                              Tamamlandı
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {tab === 'shop' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {WAR_MEDAL_SHOP.map((item) => {
                const kingMax = item.id === 'king_hammer' && state.kingLevel >= 8;
                const noBuilds = item.id === 'builder_hammer' && !hasBuildersBusy;
                const magicItemId =
                  item.id === 'book_of_building' ||
                  item.id === 'training_potion' ||
                  item.id === 'resource_potion'
                    ? item.id
                    : null;
                const stackFull =
                  magicItemId !== null && (state.magicItems[magicItemId] || 0) >= MAX_MAGIC_ITEM_STACK;
                const canAfford = state.warMedals >= item.cost;
                const disabled = !canAfford || kingMax || noBuilds || stackFull;

                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-neutral-800/75 border border-white/10 p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/15"
                        style={{ backgroundColor: `${item.accent}22` }}
                      >
                        {renderShopIcon(item)}
                      </div>
                      {magicItemId !== null && (
                        <span className="text-xs font-bold text-neutral-300 tabular-nums">
                          ×{state.magicItems[magicItemId] || 0}/{MAX_MAGIC_ITEM_STACK}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display text-sm font-bold text-white">{item.name}</h3>
                      <p className="text-xs text-neutral-300 mt-1 leading-snug">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onBuyMedalItem(item)}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-extrabold tabular-nums transition-colors ${
                        disabled
                          ? 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                          : 'bg-amber-400 hover:bg-amber-300 text-neutral-950 cursor-pointer'
                      }`}
                    >
                      <Medal className="w-3.5 h-3.5" />
                      {kingMax
                        ? 'Maks. səviyyə'
                        : noBuilds
                        ? 'Aktiv tikinti yoxdur'
                        : stackFull
                        ? 'Çanta doludur'
                        : `${item.cost} medal`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'history' && (
            war.history.length === 0 ? (
              <div className="rounded-xl bg-neutral-800/60 border border-white/10 p-10 text-center text-sm text-neutral-400">
                Hələ tamamlanmış klan müharibəsi yoxdur.
              </div>
            ) : (
              <div className="space-y-2.5">
                {war.history.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-xl bg-neutral-800/75 border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <Award
                        className={`w-5 h-5 shrink-0 ${
                          h.outcome === 'win'
                            ? 'text-emerald-400'
                            : h.outcome === 'draw'
                            ? 'text-amber-300'
                            : 'text-rose-400'
                        }`}
                      />
                      <div>
                        <div className="text-sm font-bold text-white">
                          {h.rivalName} <span className="text-xs text-neutral-400 font-normal">{h.rivalTag}</span>
                        </div>
                        <div className="text-xs text-neutral-400">
                          {h.leagueName} · {h.outcome === 'win' ? 'Qələbə' : h.outcome === 'draw' ? 'Bərabərə' : 'Məğlubiyyət'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 tabular-nums">
                      <div className="font-display text-base font-extrabold text-white">
                        {h.playerStars} — {h.rivalStars}
                      </div>
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                        <Medal className="w-3.5 h-3.5" />
                        +{h.medalsEarned}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {inspectSlotId &&
        war.enemySlots.length > 0 &&
        (war.status === 'prep' || war.status === 'active' || war.status === 'completed') && (
          <WarBaseInspector
            slots={war.enemySlots}
            initialSlotId={inspectSlotId}
            warStatus={war.status}
            attacksLeft={war.attacksLeft}
            onAttackSlot={onAttackSlot}
            onStartWarBattle={onStartWarBattle}
            onClose={() => setInspectSlotId(null)}
          />
        )}
    </div>
  );
}
