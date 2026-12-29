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
  Flame,
  FlaskConical,
  Gem,
  GitBranch,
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
  WAR_ROUND_NAMES,
  type MedalShopItem,
} from '../../game/warLeague';
import type { GameState, WarBracketMatch, WarTargetSlot } from '../../game/types';
import { WarBaseInspector, WarBaseMiniMap } from './WarBasePreview';

interface ClanWarModalProps {
  state: GameState;
  nowMs: number;
  onStartMatchmaking: () => void;
  onFinishMatchmaking: () => void;
  onStartWarBattle: () => void;
  onAttackSlot: (slot: WarTargetSlot) => void;
  onClaimWarRewards: () => void;
  onAdvanceTournamentRound: () => void;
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
  onAdvanceTournamentRound,
  onBuyMedalItem,
  onOpenClanCastle,
  onOpenTrainDrawer,
  onClose,
}: ClanWarModalProps) {
  const [tab, setTab] = useState<'war' | 'bracket' | 'shop' | 'history'>('war');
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
    setTab('war');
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
      case 'queen_hammer':
        return <Crown className="w-6 h-6" style={{ color: item.accent }} />;
      case 'warden_tome':
      case 'book_of_building':
        return <BookOpen className="w-6 h-6" style={{ color: item.accent }} />;
      case 'legendary_chest':
        return <Trophy className="w-6 h-6" style={{ color: item.accent }} />;
      case 'training_potion':
        return <Zap className="w-6 h-6" style={{ color: item.accent }} />;
      case 'resource_potion':
        return <TrendingUp className="w-6 h-6" style={{ color: item.accent }} />;
      default:
        return <Sparkles className="w-6 h-6" style={{ color: item.accent }} />;
    }
  };

  const tournament = war.tournament ?? null;
  const currentRound = tournament?.currentRound ?? 1;
  const currentRoundLabel = tournament ? WAR_ROUND_NAMES[currentRound] : null;
  const canAdvanceRound = Boolean(
    war.status === 'completed' &&
      tournament &&
      !tournament.eliminated &&
      !tournament.championWon &&
      tournament.currentRound < 3
  );
  const isChampion = Boolean(war.status === 'completed' && tournament?.championWon);
  const isEliminated = Boolean(war.status === 'completed' && tournament?.eliminated);

  const renderBracketMatchCard = (match: WarBracketMatch) => {
    const isCompleted = match.status === 'completed';
    const isActive = match.status === 'active';
    const renderClanRow = (
      clan: WarBracketMatch['clanA'],
      stars: number,
      isTop: boolean
    ) => {
      if (!clan) {
        return (
          <div
            className={`flex items-center justify-between gap-2 px-2.5 py-2 text-[11px] text-neutral-500 ${
              isTop ? 'border-b border-white/10' : ''
            }`}
          >
            <span className="italic">Gözlənilir...</span>
            <span>—</span>
          </div>
        );
      }
      const isWinner = isCompleted && match.winnerId === clan.id;
      const isLoser = isCompleted && match.winnerId !== null && match.winnerId !== clan.id;
      const isLivePlayer = clan.isPlayer && isActive && war.status !== 'completed';
      const displayStars = isLivePlayer ? war.playerStars : stars;
      return (
        <div
          className={`flex items-center justify-between gap-2 px-2.5 py-2 text-xs transition-colors ${
            isTop ? 'border-b border-white/10' : ''
          } ${
            isWinner
              ? 'bg-emerald-500/15 text-white font-bold'
              : isLoser
              ? 'opacity-45 text-neutral-400'
              : clan.isPlayer
              ? 'bg-emerald-500/10 text-emerald-200 font-semibold'
              : 'text-neutral-200'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: clan.color }}
            />
            <span className={`truncate ${isLoser ? 'line-through' : ''}`}>
              {clan.name}
            </span>
            {clan.isPlayer && (
              <span className="px-1.5 py-0.2 rounded bg-emerald-500/25 text-[9px] font-extrabold text-emerald-300 shrink-0">
                SƏN
              </span>
            )}
          </div>
          <span
            className={`tabular-nums text-xs font-extrabold shrink-0 ${
              isWinner ? 'text-amber-300' : 'text-neutral-300'
            }`}
          >
            {isCompleted || isLivePlayer ? `${displayStars}★` : '—'}
          </span>
        </div>
      );
    };

    const opponentStarsLive =
      match.isPlayerMatch && isActive && war.status !== 'completed' ? war.rivalStars : null;

    return (
      <div
        key={match.id}
        className={`rounded-xl overflow-hidden border transition-all ${
          match.isPlayerMatch && !isCompleted
            ? 'border-amber-400/60 bg-neutral-900 shadow-lg shadow-amber-500/10'
            : match.isPlayerMatch
            ? 'border-emerald-400/45 bg-neutral-900/90'
            : 'border-white/10 bg-neutral-900/75'
        }`}
      >
        <div className="flex items-center justify-between px-2.5 py-1 bg-white/5 text-[10px] font-bold">
          <span className="text-neutral-400">{WAR_ROUND_NAMES[match.round]}</span>
          <span
            className={
              isActive
                ? 'text-amber-300'
                : isCompleted
                ? 'text-emerald-300'
                : 'text-neutral-500'
            }
          >
            {isActive ? 'Canlı' : isCompleted ? 'Tamamlandı' : 'Növbəti'}
          </span>
        </div>
        {renderClanRow(
          match.clanA,
          match.clanA?.isPlayer
            ? match.starsA
            : opponentStarsLive !== null
            ? opponentStarsLive
            : match.starsA,
          true
        )}
        {renderClanRow(
          match.clanB,
          match.clanB?.isPlayer
            ? match.starsB
            : opponentStarsLive !== null
            ? opponentStarsLive
            : match.starsB,
          false
        )}
      </div>
    );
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
            <h2 className="font-display text-xl font-bold text-white">Klan Müharibə Turniri</h2>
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
              {(war.legendaryTrophies ?? 0) > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-yellow-300 font-bold inline-flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" />
                    {war.legendaryTrophies} çempionluq
                  </span>
                </>
              )}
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
            Müharibə{currentRoundLabel && war.status !== 'idle' ? ` (${currentRoundLabel})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setTab('bracket')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'bracket' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            Turnir Cədvəli
            {tournament && !tournament.eliminated && !tournament.championWon && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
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
                    <Trophy className="w-9 h-9" style={{ color: league.color }} />
                  </div>

                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                      8-Klanlı Eleminasiya Turniri · 3 Mərhələ
                    </div>
                    <h3 className="font-display text-2xl font-extrabold text-white">
                      {league.name} Kuboku
                    </h3>
                    <p className="text-sm text-neutral-300 max-w-md mx-auto mt-1.5 leading-relaxed">
                      1/4 Final, Yarımfinal və Final mərhələlərini keç. Bütün rəqibləri sıradan çıxarıb Turnir Çempionu olaraq Əfsanəvi Çempion Sandığını qazan!
                    </p>
                  </div>

                  {/* 3-Stage Preview Strip */}
                  <div className="grid grid-cols-3 gap-2 max-w-lg mx-auto text-xs">
                    <div className="rounded-xl bg-neutral-900/75 border border-white/10 px-3 py-2">
                      <div className="font-bold text-white">1. 1/4 Final</div>
                      <div className="text-[11px] text-neutral-400">8 klan yarışır</div>
                    </div>
                    <div className="rounded-xl bg-neutral-900/75 border border-white/10 px-3 py-2">
                      <div className="font-bold text-white">2. Yarımfinal</div>
                      <div className="text-[11px] text-neutral-400">1.3× mükafat</div>
                    </div>
                    <div className="rounded-xl bg-amber-500/15 border border-amber-400/35 px-3 py-2">
                      <div className="font-bold text-amber-300">3. Final 🏆</div>
                      <div className="text-[11px] text-amber-200/80">Əfsanəvi Sandıq</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto py-3.5 border-y border-white/10 text-xs tabular-nums">
                    <div>
                      <div className="text-neutral-400">Çempion Medalı</div>
                      <div className="font-display text-lg font-bold text-amber-300">
                        {Math.round(league.baseMedalsWin * 2.0 + 30)}+
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-400">Final Qızılı</div>
                      <div className="font-display text-lg font-bold text-amber-200">
                        {formatNumber(Math.round(league.bonusGoldWin * 2.15))}
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-400">Qara Eliksir</div>
                      <div className="font-display text-lg font-bold text-purple-300">
                        +450+
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-400">Çempion Daşı</div>
                      <div className="font-display text-lg font-bold text-emerald-300">
                        +45+ Daş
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
                    Turnir Başlat (8 Klan)
                  </button>
                </div>
              )}

              {/* MATCHING STATE */}
              {war.status === 'matching' && (
                <div className="rounded-2xl bg-neutral-800/80 border border-amber-400/30 p-10 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full border-4 border-amber-400/30 border-t-amber-400 animate-spin" />
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">8-Klanlı Turnir Püşkü Atılır...</h3>
                    <p className="text-xs text-neutral-400 mt-1">{league.name} · 1/4 Final cütləri formalaşır</p>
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
                  {/* Live Elimination Stage Stepper */}
                  {tournament && (
                    <div className="rounded-2xl bg-neutral-950/70 border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
                        {([1, 2, 3] as const).map((r, idx) => {
                          const isCurrent = tournament.currentRound === r;
                          const isPast = tournament.currentRound > r || (tournament.championWon && r === 3);
                          const isElimHere = tournament.eliminated && isCurrent;
                          return (
                            <div key={r} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                              {idx > 0 && <span className="text-neutral-600 text-xs">→</span>}
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold border ${
                                  isElimHere
                                    ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                                    : tournament.championWon && r === 3
                                    ? 'bg-amber-400/25 border-amber-300/60 text-amber-200'
                                    : isCurrent
                                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                                    : isPast
                                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                                    : 'bg-white/5 border-white/10 text-neutral-500'
                                }`}
                              >
                                {isPast && !isElimHere && <CheckCircle2 className="w-3 h-3" />}
                                {WAR_ROUND_NAMES[r]}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => setTab('bracket')}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold text-amber-200 cursor-pointer shrink-0"
                      >
                        <GitBranch className="w-3.5 h-3.5" />
                        Cədvələ bax →
                      </button>
                    </div>
                  )}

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
                            ? `${currentRoundLabel ? `${currentRoundLabel} · ` : ''}${formatDuration(prepSecondsLeft)}`
                            : war.status === 'active'
                            ? `${currentRoundLabel ? `${currentRoundLabel} · ` : ''}Hücum: ${war.attacksLeft}/3`
                            : currentRoundLabel
                            ? `${currentRoundLabel} bitdi`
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
                          : 'Mərhələ tamamlandı — cədvəli və mükafatları yoxla.'}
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

                  {/* Completed Round / Championship Reward Banner */}
                  {war.status === 'completed' && (
                    <div
                      className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                        isChampion
                          ? 'bg-gradient-to-br from-amber-500/25 via-yellow-500/10 to-orange-500/20 border-amber-300/60 shadow-lg shadow-amber-500/15'
                          : canAdvanceRound
                          ? 'bg-emerald-500/15 border-emerald-400/45'
                          : isEliminated || war.lastOutcome === 'loss'
                          ? 'bg-rose-500/15 border-rose-400/40'
                          : 'bg-amber-500/15 border-amber-400/40'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Trophy
                            className={`w-5 h-5 ${
                              isChampion
                                ? 'text-yellow-300'
                                : canAdvanceRound
                                ? 'text-emerald-300'
                                : war.lastOutcome === 'draw'
                                ? 'text-amber-200'
                                : 'text-rose-300'
                            }`}
                          />
                          <h3 className="font-display text-lg font-extrabold text-white">
                            {isChampion
                              ? 'TURNİR ÇEMPİONU! 🏆'
                              : canAdvanceRound && tournament
                              ? `${WAR_ROUND_NAMES[tournament.currentRound]} Qələbəsi!`
                              : isEliminated && tournament
                              ? `${WAR_ROUND_NAMES[tournament.currentRound]} — Turnirdən Çıxış`
                              : war.lastOutcome === 'win'
                              ? 'Müharibə Qələbəsi!'
                              : war.lastOutcome === 'draw'
                              ? 'Bərabər Nəticə'
                              : 'Müharibə Məğlubiyyəti'}
                          </h3>
                          {isChampion && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-400/25 border border-amber-300/50 text-[10px] font-extrabold text-amber-200">
                              ƏFSANƏVİ SANDIQ
                            </span>
                          )}
                        </div>
                        {war.lastOutcome === 'draw' && tournament && (
                          <p className="text-[11px] text-neutral-300">
                            {canAdvanceRound
                              ? 'Ulduzlar bərabər idi — yüksək dağıntı faizi ilə növbəti mərhələyə keçdin!'
                              : 'Ulduzlar bərabər qaldı — rəqib dağıntı faizi fərqi ilə üstün oldu.'}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums pt-0.5 text-neutral-200">
                          <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                            <Medal className="w-3.5 h-3.5" />+{war.pendingMedals} medal
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-amber-200">
                            <Coins className="w-3.5 h-3.5" />+{formatNumber(war.pendingBonusGold)} qızıl
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-fuchsia-300">
                            <Droplet className="w-3.5 h-3.5" />+{formatNumber(war.pendingBonusElixir)} eliksir
                          </span>
                          {(war.pendingDarkElixir ?? 0) > 0 && (
                            <span className="inline-flex items-center gap-1 font-bold text-purple-300">
                              <Flame className="w-3.5 h-3.5" />+{formatNumber(war.pendingDarkElixir ?? 0)} qara
                            </span>
                          )}
                          {(war.pendingGems ?? 0) > 0 && (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                              <Gem className="w-3.5 h-3.5" />+{war.pendingGems} daş
                            </span>
                          )}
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

                      <div className="flex flex-wrap items-center gap-2">
                        {canAdvanceRound && tournament ? (
                          <button
                            type="button"
                            onClick={onAdvanceTournamentRound}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-neutral-950 text-xs font-extrabold cursor-pointer shadow-lg"
                          >
                            <Swords className="w-3.5 h-3.5" />
                            {war.rewardsClaimed
                              ? `${WAR_ROUND_NAMES[(tournament.currentRound + 1) as 2 | 3]}a Keç →`
                              : `Mükafatı Al və ${WAR_ROUND_NAMES[(tournament.currentRound + 1) as 2 | 3]}a Keç →`}
                          </button>
                        ) : !war.rewardsClaimed ? (
                          <button
                            type="button"
                            onClick={onClaimWarRewards}
                            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer shadow-lg"
                          >
                            {isChampion ? 'Əfsanəvi Mükafatı Al' : 'Mükafatı al'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={onStartMatchmaking}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-extrabold cursor-pointer"
                          >
                            <Search className="w-3.5 h-3.5" />
                            Yeni Turnir Başlat
                          </button>
                        )}
                      </div>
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

          {tab === 'bracket' && (
            !tournament ? (
              <div className="rounded-2xl bg-neutral-800/70 border border-white/10 p-8 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
                  <GitBranch className="w-7 h-7 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-white">Aktiv Turnir Cədvəli Yoxdur</h3>
                  <p className="text-xs text-neutral-400 max-w-md mx-auto mt-1">
                    8-klanlı eleminasiya turnirinə qoşulduqda 1/4 Final, Yarımfinal və Final qarşılaşmaları burada canlı izlənəcək.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTab('war');
                    if (war.status === 'idle') onStartMatchmaking();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer"
                >
                  <Swords className="w-3.5 h-3.5" />
                  Turnirə Başla
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Legendary Prize Banner */}
                <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-purple-500/15 border border-amber-400/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                      <Trophy className="w-5 h-5 text-amber-300" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-amber-200">
                        Final Çempion Mükafatı — Əfsanəvi Sandıq
                      </div>
                      <div className="text-[11px] text-neutral-300 mt-0.5 tabular-nums">
                        2× Liqa Medalı · +450 Qara Eliksir · +45 Daş · İnşaat Kitabı · Əfsanəvi Kubok
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('war')}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer"
                  >
                    Müharibəyə qayıt
                  </button>
                </div>

                {/* Live 3-Round Elimination Tree */}
                <div className="overflow-x-auto pb-2">
                  <div className="min-w-[630px] grid grid-cols-3 gap-4 items-stretch">
                    {/* Column 1: Quarterfinals */}
                    <div className="space-y-2.5 flex flex-col justify-between">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-400 px-1">
                        1/4 Final (4 Oyun)
                      </div>
                      <div className="space-y-2.5 flex-1 flex flex-col justify-between">
                        {tournament.matches
                          .filter((m) => m.round === 1)
                          .map((m) => renderBracketMatchCard(m))}
                      </div>
                    </div>

                    {/* Column 2: Semifinals */}
                    <div className="space-y-2.5 flex flex-col">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-400 px-1">
                        Yarımfinal (2 Oyun)
                      </div>
                      <div className="flex-1 flex flex-col justify-around gap-4 py-4">
                        {tournament.matches
                          .filter((m) => m.round === 2)
                          .map((m) => renderBracketMatchCard(m))}
                      </div>
                    </div>

                    {/* Column 3: Final + Champion */}
                    <div className="space-y-2.5 flex flex-col">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 px-1">
                        Final & Çempion
                      </div>
                      <div className="flex-1 flex flex-col justify-center gap-4">
                        {tournament.matches
                          .filter((m) => m.round === 3)
                          .map((m) => renderBracketMatchCard(m))}

                        {(() => {
                          const finalMatch = tournament.matches.find((m) => m.id === 'fin-0');
                          const winnerClan = finalMatch?.winnerId
                            ? finalMatch.clanA?.id === finalMatch.winnerId
                              ? finalMatch.clanA
                              : finalMatch.clanB
                            : null;
                          return (
                            <div
                              className={`rounded-xl border p-3.5 text-center space-y-1.5 ${
                                winnerClan?.isPlayer
                                  ? 'bg-gradient-to-br from-amber-500/25 to-emerald-500/20 border-amber-300/60'
                                  : winnerClan
                                  ? 'bg-neutral-900/90 border-white/15'
                                  : 'bg-neutral-900/50 border-dashed border-white/15'
                              }`}
                            >
                              <Trophy
                                className={`w-6 h-6 mx-auto ${
                                  winnerClan ? 'text-amber-300' : 'text-neutral-600'
                                }`}
                              />
                              <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                Turnir Çempionu
                              </div>
                              <div className="font-display text-sm font-extrabold text-white">
                                {winnerClan ? winnerClan.name : 'Finalda Müəyyən Olunacaq'}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}

          {tab === 'shop' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {WAR_MEDAL_SHOP.map((item) => {
                const kingMax = item.id === 'king_hammer' && state.kingLevel >= 8;
                const queenMax = item.id === 'queen_hammer' && state.queenLevel >= 8;
                const wardenMax = item.id === 'warden_tome' && (state.wardenLevel || 1) >= 6;
                const noBuilds = item.id === 'builder_hammer' && !hasBuildersBusy;
                const magicItemId =
                  item.id === 'book_of_building' ||
                  item.id === 'training_potion' ||
                  item.id === 'resource_potion'
                    ? item.id
                    : null;
                const stackFull =
                  (magicItemId !== null &&
                    (state.magicItems[magicItemId] || 0) >= MAX_MAGIC_ITEM_STACK) ||
                  (item.id === 'legendary_chest' &&
                    (state.magicItems.book_of_building || 0) >= MAX_MAGIC_ITEM_STACK);
                const canAfford = state.warMedals >= item.cost;
                const disabled =
                  !canAfford || kingMax || queenMax || wardenMax || noBuilds || stackFull;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl p-4 flex flex-col gap-3 border ${
                      item.legendary
                        ? 'bg-gradient-to-br from-amber-500/12 via-neutral-800/85 to-purple-500/12 border-amber-400/35'
                        : 'bg-neutral-800/75 border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/15"
                        style={{ backgroundColor: `${item.accent}22` }}
                      >
                        {renderShopIcon(item)}
                      </div>
                      {item.legendary ? (
                        <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/40 text-[10px] font-extrabold text-amber-200">
                          ƏFSANƏVİ
                        </span>
                      ) : (
                        magicItemId !== null && (
                          <span className="text-xs font-bold text-neutral-300 tabular-nums">
                            ×{state.magicItems[magicItemId] || 0}/{MAX_MAGIC_ITEM_STACK}
                          </span>
                        )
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
                      {kingMax || queenMax || wardenMax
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
                    className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
                      h.isTournamentChampion
                        ? 'bg-amber-500/12 border-amber-400/40'
                        : 'bg-neutral-800/75 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {h.isTournamentChampion ? (
                        <Trophy className="w-5 h-5 shrink-0 text-amber-300" />
                      ) : (
                        <Award
                          className={`w-5 h-5 shrink-0 ${
                            h.outcome === 'win'
                              ? 'text-emerald-400'
                              : h.outcome === 'draw'
                              ? 'text-amber-300'
                              : 'text-rose-400'
                          }`}
                        />
                      )}
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white">
                            {h.rivalName} <span className="text-xs text-neutral-400 font-normal">{h.rivalTag}</span>
                          </span>
                          {h.tournamentRoundLabel && (
                            <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-bold text-amber-200">
                              {h.tournamentRoundLabel}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-neutral-400">
                          {h.leagueName} · {h.outcome === 'win' ? 'Qələbə' : h.outcome === 'draw' ? 'Bərabərə' : 'Məğlubiyyət'}
                          {(h.darkElixirEarned ?? 0) > 0 ? ` · +${h.darkElixirEarned} qara` : ''}
                          {(h.gemsEarned ?? 0) > 0 ? ` · +${h.gemsEarned} daş` : ''}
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
