import { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Coins,
  Crown,
  Droplet,
  Edit2,
  Flame,
  Gem,
  Gift,
  Lock,
  Medal,
  MessageSquare,
  ScrollText,
  Share2,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trophy,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  buildLegendLeagueRankings,
  getPlayerTrophyLeague,
  TROPHY_LEAGUES,
  type TrophyLeagueDef,
} from '../../game/clanGames';
import {
  BUILDING_DEFS,
  formatNumber,
  getChampionStats,
  getKingStats,
  getQueenStats,
  getTownHallLevel,
  getWardenStats,
  HERO_EQUIPMENT_DEFS,
  HERO_PET_DEFS,
  KING_SKINS,
  QUEEN_SKINS,
  ROYAL_CHAMPION_UNLOCK_TH,
} from '../../game/config';
import type { GameState, HeroEquipmentId, HeroId, HeroPetId } from '../../game/types';

interface ProfileLeagueAppProps {
  state: GameState;
  onUpdateChiefName: (name: string) => void;
  onClaimLeagueReward: (leagueId: string) => void;
  onShareProfileToClan: (summaryText: string) => void;
  onOpenClanChat: () => void;
  onClose: () => void;
}

export function ProfileLeagueApp({
  state,
  onUpdateChiefName,
  onClaimLeagueReward,
  onShareProfileToClan,
  onOpenClanChat,
  onClose,
}: ProfileLeagueAppProps) {
  const [tab, setTab] = useState<'profile' | 'road' | 'leaderboard'>('profile');
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.chiefName || 'Başçı');
  const [copiedTag, setCopiedTag] = useState(false);

  const thLevel = getTownHallLevel(state.buildings);
  const playerTag = `#AZ-${2026}-TH${thLevel}`;
  const chiefName = state.chiefName || 'Başçı';
  const { current: currentLeague, next: nextLeague, progressPct } = getPlayerTrophyLeague(state.trophies);
  const claimedRewards = state.claimedLeagueRewards ?? [];
  const legendaryTrophies = state.warLeague?.legendaryTrophies ?? 0;

  const rankings = buildLegendLeagueRankings(
    chiefName,
    state.trophies,
    thLevel,
    legendaryTrophies
  );

  const handleSaveName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed) {
      onUpdateChiefName(trimmed);
    }
    setIsEditingName(false);
  };

  const handleShareToClan = () => {
    const heroInfo = `Kral Sv.${state.kingLevel}, Kraliça Sv.${state.queenLevel}${
      thLevel >= 5 ? `, Mühafiz Sv.${state.wardenLevel || 1}` : ''
    }${thLevel >= ROYAL_CHAMPION_UNLOCK_TH ? `, Çempion Sv.${state.championLevel || 1}` : ''}`;
    const text = `🏆 ${chiefName} profil kartı: ${currentLeague.name} (${state.trophies} kubok, TH ${thLevel}) · Qələbələr: ${state.wins} · ${heroInfo}`;
    onShareProfileToClan(text);
  };

  const renderRewardIcon = (league: TrophyLeagueDef) => {
    if (league.rewardKind === 'gems') {
      return <Gem className="w-4 h-4 text-emerald-300 shrink-0" />;
    }
    if (league.rewardKind === 'ore') {
      return <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />;
    }
    if (league.rewardMagicItem === 'book_of_heroes') {
      return <Crown className="w-4 h-4 text-sky-300 shrink-0" />;
    }
    if (league.rewardMagicItem === 'rune_of_gold') {
      return <Coins className="w-4 h-4 text-amber-300 shrink-0" />;
    }
    if (league.rewardMagicItem === 'wall_ring') {
      return <Shield className="w-4 h-4 text-orange-300 shrink-0" />;
    }
    return <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />;
  };

  return (
    <div className="relative flex flex-col h-full w-full bg-neutral-950 text-white overflow-hidden select-none">
      {/* Top App Header */}
      <div className="relative z-20 flex items-center justify-between px-4 py-3 bg-neutral-900/90 backdrop-blur-md border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md">
            <Trophy className="w-5 h-5 text-neutral-950 font-extrabold" />
          </div>
          <div>
            <h1 className="font-display text-sm sm:text-base font-extrabold text-white leading-tight">
              Profil və Kubok Liqası
            </h1>
            <p className="text-[11px] text-neutral-400">
              Başçı kartı, 8 pilləli Kubok Yolu və Əfsanə Liqası reytinqi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShareToClan}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-xs font-bold transition-colors cursor-pointer"
            title="Profil məlumatlarını klan çatında paylaş"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Klana Paylaş</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Bağla"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Chief Identity Banner */}
      <div className="relative z-10 px-4 py-3.5 bg-gradient-to-r from-amber-950/60 via-neutral-900 to-slate-900 border-b border-white/10 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shadow-lg shrink-0">
              <div className="w-full h-full rounded-[14px] bg-neutral-950 flex items-center justify-center">
                <Crown className="w-6 h-6 text-amber-300" />
              </div>
              <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-md bg-amber-400 text-neutral-950 text-[10px] font-extrabold shadow tabular-nums">
                TH {thLevel}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {isEditingName ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      maxLength={16}
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                      className="px-2 py-0.5 rounded-lg bg-neutral-800 border border-amber-400 text-xs font-bold text-white focus:outline-hidden"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleSaveName}
                      className="p-1 rounded bg-amber-500 text-neutral-950 text-xs font-extrabold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 group">
                    <h2 className="font-display text-base sm:text-lg font-extrabold text-white truncate">
                      {chiefName}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(chiefName);
                        setIsEditingName(true);
                      }}
                      className="p-1 rounded-md text-neutral-400 hover:text-amber-300 hover:bg-white/5 transition-colors cursor-pointer"
                      title="Başçı adını dəyiş"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <span
                  onClick={() => {
                    navigator.clipboard?.writeText(playerTag);
                    setCopiedTag(true);
                    setTimeout(() => setCopiedTag(false), 2000);
                  }}
                  className="text-[11px] font-mono font-medium text-neutral-400 hover:text-white cursor-pointer px-1.5 py-0.5 rounded bg-white/5 border border-white/5"
                  title="Teqi kopyala"
                >
                  {copiedTag ? 'Kopyalandı!' : playerTag}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-neutral-300 mt-0.5">
                <span className="font-semibold text-amber-200 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-sky-400" />
                  Qarabağ Şahinləri
                </span>
                <span className="text-neutral-500">·</span>
                <span className="font-bold text-sky-300 tabular-nums">
                  {state.trophies} Kubok
                </span>
                {legendaryTrophies > 0 && (
                  <>
                    <span className="text-neutral-500">·</span>
                    <span className="font-extrabold text-purple-300 flex items-center gap-0.5 tabular-nums">
                      <Trophy className="w-3 h-3" />
                      {legendaryTrophies} Əfsanə
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Current League Pill */}
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-neutral-900/80 border border-white/10 shrink-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs"
              style={{ backgroundColor: `${currentLeague.badgeColor}25`, color: currentLeague.badgeColor }}
            >
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] text-neutral-400 uppercase font-extrabold">Liqa Statusu</div>
              <div className="text-xs font-bold text-white">{currentLeague.name}</div>
            </div>
          </div>
        </div>

        {/* Progress to Next League */}
        {nextLeague && (
          <div className="mt-3 space-y-1 tabular-nums">
            <div className="flex justify-between text-[11px]">
              <span className="text-neutral-400">
                Növbəti: <strong className="text-neutral-200">{nextLeague.name}</strong>
              </span>
              <span className="font-bold text-amber-300">
                {state.trophies} / {nextLeague.minTrophies} kubok ({progressPct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 px-4 py-2 bg-neutral-900/60 border-b border-white/10 shrink-0 overflow-x-auto">
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
            tab === 'profile'
              ? 'bg-amber-400 text-neutral-950'
              : 'bg-neutral-800/80 text-neutral-300 hover:text-white'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          Profil &amp; Qəhrəmanlar
        </button>

        <button
          type="button"
          onClick={() => setTab('road')}
          className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
            tab === 'road'
              ? 'bg-amber-400 text-neutral-950'
              : 'bg-neutral-800/80 text-neutral-300 hover:text-white'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          Kubok Yolu (Liqalar)
          {TROPHY_LEAGUES.some((l) => state.trophies >= l.minTrophies && !claimedRewards.includes(l.id)) && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('leaderboard')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
            tab === 'leaderboard'
              ? 'bg-purple-400 text-neutral-950'
              : 'bg-neutral-800/80 text-neutral-300 hover:text-white'
          }`}
        >
          <Medal className="w-3.5 h-3.5" />
          Əfsanə Reytinqi
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-4 space-y-4">
        {tab === 'profile' && (
          <div className="space-y-4">
            {/* 4 Heroes Showcase */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-neutral-400">
                  Kəndin 4 Böyük Qəhrəmanı
                </h3>
                <span className="text-[11px] text-neutral-400 tabular-nums">
                  Maksimum səviyyə: Sv. 8
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Barbarian King */}
                <div className="rounded-2xl bg-neutral-900/80 border border-amber-400/30 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center font-display font-extrabold text-amber-300 text-base">
                        K
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display text-sm font-bold text-white">Barbar Kralı</h4>
                          <span className="text-xs font-extrabold text-amber-300 tabular-nums">
                            Sv. {state.kingLevel}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-400">
                          Görünüş: {KING_SKINS.find((s) => s.id === (state.kingSkin || 'classic'))?.name ?? 'Klassik'}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-400/15 text-amber-200 border border-amber-400/30 tabular-nums">
                      DPS {Math.round(getKingStats(state.kingLevel).damage / getKingStats(state.kingLevel).attackInterval)} · HP {formatNumber(getKingStats(state.kingLevel).hp)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-white/5">
                    <div className="bg-neutral-950/60 rounded-lg p-2 border border-white/5">
                      <span className="text-neutral-400 block text-[10px]">Təchizat</span>
                      <strong className="text-white truncate block">
                        {state.equippedEquipment?.king
                          ? HERO_EQUIPMENT_DEFS[state.equippedEquipment.king as HeroEquipmentId]?.name
                          : 'Yoxdur'}
                      </strong>
                    </div>
                    <div className="bg-neutral-950/60 rounded-lg p-2 border border-white/5">
                      <span className="text-neutral-400 block text-[10px]">Yoldaş Heyvan</span>
                      <strong className="text-white truncate block">
                        {state.equippedPets?.king
                          ? HERO_PET_DEFS[state.equippedPets.king as HeroPetId]?.name
                          : 'Təyin edilməyib'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Archer Queen */}
                <div className="rounded-2xl bg-neutral-900/80 border border-fuchsia-400/30 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 flex items-center justify-center font-display font-extrabold text-fuchsia-300 text-base">
                        Q
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display text-sm font-bold text-white">Oxçu Kraliçası</h4>
                          <span className="text-xs font-extrabold text-fuchsia-300 tabular-nums">
                            Sv. {state.queenLevel}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-400">
                          Görünüş: {QUEEN_SKINS.find((s) => s.id === (state.queenSkin || 'classic'))?.name ?? 'Klassik'}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-fuchsia-400/15 text-fuchsia-200 border border-fuchsia-400/30 tabular-nums">
                      DPS {Math.round(getQueenStats(state.queenLevel).damage / getQueenStats(state.queenLevel).attackInterval)} · HP {formatNumber(getQueenStats(state.queenLevel).hp)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-white/5">
                    <div className="bg-neutral-950/60 rounded-lg p-2 border border-white/5">
                      <span className="text-neutral-400 block text-[10px]">Təchizat</span>
                      <strong className="text-white truncate block">
                        {state.equippedEquipment?.queen
                          ? HERO_EQUIPMENT_DEFS[state.equippedEquipment.queen as HeroEquipmentId]?.name
                          : 'Yoxdur'}
                      </strong>
                    </div>
                    <div className="bg-neutral-950/60 rounded-lg p-2 border border-white/5">
                      <span className="text-neutral-400 block text-[10px]">Yoldaş Heyvan</span>
                      <strong className="text-white truncate block">
                        {state.equippedPets?.queen
                          ? HERO_PET_DEFS[state.equippedPets.queen as HeroPetId]?.name
                          : 'Təyin edilməyib'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Grand Warden */}
                <div className="rounded-2xl bg-neutral-900/80 border border-sky-400/30 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center font-display font-extrabold text-sky-300 text-base">
                        W
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display text-sm font-bold text-white">Böyük Mühafiz</h4>
                          <span className="text-xs font-extrabold text-sky-300 tabular-nums">
                            Sv. {state.wardenLevel || 1}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-400">Əbədi Həyat &amp; Qoruma Aurası</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-400/15 text-sky-200 border border-sky-400/30 tabular-nums">
                      DPS {Math.round(getWardenStats(state.wardenLevel || 1).damage / getWardenStats(state.wardenLevel || 1).attackInterval)} · HP {formatNumber(getWardenStats(state.wardenLevel || 1).hp)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-white/5">
                    <div className="bg-neutral-950/60 rounded-lg p-2 border border-white/5">
                      <span className="text-neutral-400 block text-[10px]">Təchizat</span>
                      <strong className="text-white truncate block">
                        {state.equippedEquipment?.warden
                          ? HERO_EQUIPMENT_DEFS[state.equippedEquipment.warden as HeroEquipmentId]?.name
                          : 'Yoxdur'}
                      </strong>
                    </div>
                    <div className="bg-neutral-950/60 rounded-lg p-2 border border-white/5">
                      <span className="text-neutral-400 block text-[10px]">Yoldaş Heyvan</span>
                      <strong className="text-white truncate block">
                        {state.equippedPets?.warden
                          ? HERO_PET_DEFS[state.equippedPets.warden as HeroPetId]?.name
                          : 'Təyin edilməyib'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Royal Champion */}
                <div
                  className={`rounded-2xl border p-3.5 space-y-2.5 ${
                    thLevel >= ROYAL_CHAMPION_UNLOCK_TH
                      ? 'bg-neutral-900/80 border-rose-400/30'
                      : 'bg-neutral-950/50 border-white/10 opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center font-display font-extrabold text-rose-300 text-base">
                        RC
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display text-sm font-bold text-white">Kral Çempionu</h4>
                          {thLevel >= ROYAL_CHAMPION_UNLOCK_TH ? (
                            <span className="text-xs font-extrabold text-rose-300 tabular-nums">
                              Sv. {state.championLevel || 1}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-400">
                              TH {ROYAL_CHAMPION_UNLOCK_TH}-də açılır
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-neutral-400">
                          {thLevel >= ROYAL_CHAMPION_UNLOCK_TH
                            ? 'Uçan Qalxan & Müdafiə Ovçusu'
                            : 'Town Hall 6 səviyyəsində azad edilir'}
                        </div>
                      </div>
                    </div>
                    {thLevel >= ROYAL_CHAMPION_UNLOCK_TH && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-400/15 text-rose-200 border border-rose-400/30 tabular-nums">
                        DPS {Math.round(getChampionStats(state.championLevel || 1).damage / getChampionStats(state.championLevel || 1).attackInterval)} · HP {formatNumber(getChampionStats(state.championLevel || 1).hp)}
                      </span>
                    )}
                  </div>

                  {thLevel >= ROYAL_CHAMPION_UNLOCK_TH ? (
                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-white/5">
                      <div className="bg-neutral-950/60 rounded-lg p-2 border border-white/5">
                        <span className="text-neutral-400 block text-[10px]">Təchizat</span>
                        <strong className="text-white truncate block">Kral Qalxanı</strong>
                      </div>
                      <div className="bg-neutral-950/60 rounded-lg p-2 border border-white/5">
                        <span className="text-neutral-400 block text-[10px]">Yoldaş Heyvan</span>
                        <strong className="text-white truncate block">Təyin edilməyib</strong>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-neutral-400 pt-1">
                      Kəndini gücləndir və Town Hall Sv. 6-ya çataraq 4-cü qəhrəmanı aç!
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Career Record Stats */}
            <div>
              <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-neutral-400 mb-2.5">
                Karyera Statistikası
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
                <div className="rounded-xl bg-neutral-900/75 border border-white/10 p-3">
                  <div className="text-[11px] text-neutral-400 flex items-center gap-1">
                    <Swords className="w-3 h-3 text-rose-300" />
                    Hücum Qələbəsi
                  </div>
                  <div className="text-lg font-extrabold text-white mt-0.5">
                    {state.wins} <span className="text-xs text-neutral-400">/ {state.totalRaids}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-neutral-900/75 border border-white/10 p-3">
                  <div className="text-[11px] text-neutral-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    Cəmi Ulduzlar
                  </div>
                  <div className="text-lg font-extrabold text-amber-300 mt-0.5">
                    {formatNumber(state.stats.totalStarsEarned)}★
                  </div>
                </div>

                <div className="rounded-xl bg-neutral-900/75 border border-white/10 p-3">
                  <div className="text-[11px] text-neutral-400 flex items-center gap-1">
                    <Target className="w-3 h-3 text-emerald-300" />
                    Ən Yaxşı Dağıntı
                  </div>
                  <div className="text-lg font-extrabold text-emerald-300 mt-0.5">
                    {state.bestDestructionPct ?? 100}%
                  </div>
                </div>

                <div className="rounded-xl bg-neutral-900/75 border border-white/10 p-3">
                  <div className="text-[11px] text-neutral-400 flex items-center gap-1">
                    <Shield className="w-3 h-3 text-sky-300" />
                    Müdafiə Qələbəsi
                  </div>
                  <div className="text-lg font-extrabold text-sky-300 mt-0.5">
                    {state.stats.defensesWon}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'road' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-neutral-900/80 border border-white/10 px-4 py-3 text-xs text-neutral-300">
              Kubok qazanaraq yeni Liqalara yüksəl. Hər çatdığın liqada birdəfəlik qiymətli Daş, Filiz, Divar Üzüyü və ya Kitab qazan!
            </div>

            <div className="space-y-2.5">
              {TROPHY_LEAGUES.map((league, idx) => {
                const reached = state.trophies >= league.minTrophies;
                const isClaimed = claimedRewards.includes(league.id);
                const isCurrent = currentLeague.id === league.id;

                return (
                  <div
                    key={league.id}
                    className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 transition-all ${
                      isCurrent
                        ? 'bg-gradient-to-r from-amber-950/70 via-neutral-900 to-emerald-950/50 border-amber-400/60 ring-1 ring-amber-300/40'
                        : reached
                        ? 'bg-neutral-900/85 border-white/15'
                        : 'bg-neutral-950/50 border-white/5 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm shrink-0"
                        style={{ backgroundColor: `${league.badgeColor}22`, color: league.badgeColor }}
                      >
                        <Trophy className="w-6 h-6" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-display text-sm font-bold text-white">{league.name}</h4>
                          {isCurrent && (
                            <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-amber-400 text-neutral-950">
                              Hazırkı
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-neutral-400 tabular-nums">
                          Tələb: {league.minTrophies} kubok
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-950/70 border border-white/10 text-xs font-bold">
                        {renderRewardIcon(league)}
                        <span>{league.rewardLabel}</span>
                      </div>

                      {isClaimed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 px-2 py-1">
                          <Check className="w-4 h-4" />
                          Alındı
                        </span>
                      ) : reached ? (
                        <button
                          type="button"
                          onClick={() => onClaimLeagueReward(league.id)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-extrabold cursor-pointer shadow-md transition-all active:scale-95"
                        >
                          Mükafatı Al
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 px-2 py-1">
                          <Lock className="w-3.5 h-3.5" />
                          Kilidli
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'leaderboard' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-purple-950/40 border border-purple-400/35 px-4 py-3 text-xs text-purple-200">
              Əfsanə Liqası reytinqi hər mövsüm ən güclü Azərbaycan klan başçılarını bir araya gətirir. Kubok toplayaraq reytinq pillələrini fəth et!
            </div>

            <div className="rounded-2xl bg-neutral-900/80 border border-white/10 overflow-hidden divide-y divide-white/5 tabular-nums">
              {rankings.map((chief) => {
                const isPlayer = chief.isPlayer;
                return (
                  <div
                    key={chief.id}
                    className={`flex items-center justify-between px-4 py-3 transition-colors ${
                      isPlayer ? 'bg-amber-500/15 border-l-4 border-amber-400' : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 text-center text-xs font-extrabold ${
                          chief.rank === 1
                            ? 'text-amber-300'
                            : chief.rank === 2
                            ? 'text-slate-300'
                            : chief.rank === 3
                            ? 'text-amber-600'
                            : 'text-neutral-500'
                        }`}
                      >
                        #{chief.rank}
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold truncate ${isPlayer ? 'text-amber-300' : 'text-white'}`}>
                            {chief.name}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 border border-white/5">
                            TH {chief.th}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-400 truncate">{chief.clan}</div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-extrabold text-sky-300 flex items-center justify-end gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        {formatNumber(chief.trophies)}
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        {chief.legends} Əfsanə Kuboku
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
