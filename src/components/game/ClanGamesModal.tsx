import { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Coins,
  Crown,
  Droplet,
  Flame,
  Gem,
  Gift,
  Lock,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  CLAN_GAME_CHALLENGES,
  CLAN_GAMES_BONUS_PICK_POINTS,
  CLAN_GAMES_PERSONAL_CAP,
  CLAN_GAMES_TIERS,
  createInitialClanGamesState,
  getClanGamesMatesBreakdown,
  getClanGamesTotalPoints,
  type ClanGamesRewardOption,
} from '../../game/clanGames';
import { formatNumber } from '../../game/config';
import type { GameState } from '../../game/types';

interface ClanGamesModalProps {
  state: GameState;
  onStartChallenge: (challengeId: string) => void;
  onAbandonChallenge: () => void;
  onCompleteChallenge: () => void;
  onSelectTierReward: (tier: number, rewardId: string) => void;
  onClaimTier: (tier: number) => void;
  onClaimBonusPick: (tier: number, rewardId: string) => void;
  onStartNewSeason: () => void;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<'raid' | 'upgrade' | 'economy' | 'army', { label: string; badge: string }> = {
  raid: { label: 'Döyüş', badge: 'bg-rose-500/20 text-rose-200 border-rose-400/35' },
  upgrade: { label: 'İnşaat', badge: 'bg-amber-500/20 text-amber-200 border-amber-400/35' },
  economy: { label: 'İqtisadiyyat', badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35' },
  army: { label: 'Ordu', badge: 'bg-sky-500/20 text-sky-200 border-sky-400/35' },
};

function renderRewardIcon(opt: ClanGamesRewardOption) {
  if (opt.kind === 'gems') return <Gem className="w-4 h-4 text-emerald-300 shrink-0" />;
  if (opt.kind === 'gold') return <Coins className="w-4 h-4 text-amber-300 shrink-0" />;
  if (opt.kind === 'elixir') return <Droplet className="w-4 h-4 text-fuchsia-300 shrink-0" />;
  if (opt.kind === 'dark_elixir') return <Flame className="w-4 h-4 text-purple-300 shrink-0" />;
  if (opt.kind === 'ore') return <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />;
  if (opt.kind === 'combo_book_ore') return <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />;
  switch (opt.magicItem) {
    case 'book_of_building':
      return <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />;
    case 'book_of_heroes':
      return <Crown className="w-4 h-4 text-sky-300 shrink-0" />;
    case 'training_potion':
      return <Zap className="w-4 h-4 text-fuchsia-300 shrink-0" />;
    case 'resource_potion':
      return <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />;
    case 'rune_of_gold':
      return <Coins className="w-4 h-4 text-amber-300 shrink-0" />;
    case 'rune_of_elixir':
      return <Droplet className="w-4 h-4 text-fuchsia-300 shrink-0" />;
    case 'wall_ring':
      return <Shield className="w-4 h-4 text-orange-300 shrink-0" />;
    default:
      return <Gift className="w-4 h-4 text-amber-300 shrink-0" />;
  }
}

export function ClanGamesModal({
  state,
  onStartChallenge,
  onAbandonChallenge,
  onCompleteChallenge,
  onSelectTierReward,
  onClaimTier,
  onClaimBonusPick,
  onStartNewSeason,
  onClose,
}: ClanGamesModalProps) {
  const [tab, setTab] = useState<'challenges' | 'rewards' | 'team'>('challenges');
  const [bonusPickMode, setBonusPickMode] = useState(false);

  const cg = state.clanGames ?? createInitialClanGamesState();
  const totalPts = getClanGamesTotalPoints(cg);
  const maxTeamPts = CLAN_GAMES_TIERS[CLAN_GAMES_TIERS.length - 1].requiredTeamPoints;
  const teamProgressPct = Math.min(100, Math.round((totalPts / maxTeamPts) * 100));
  const personalPct = Math.min(100, Math.round((cg.personalPoints / CLAN_GAMES_PERSONAL_CAP) * 100));
  const activeDef = cg.activeChallenge
    ? CLAN_GAME_CHALLENGES.find((c) => c.id === cg.activeChallenge!.id) ?? null
    : null;
  const boardDefs = cg.boardIds
    .map((id) => CLAN_GAME_CHALLENGES.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const mates = getClanGamesMatesBreakdown(cg);

  const hasClaimedAllTiers = CLAN_GAMES_TIERS.every((t) => cg.claimedTiers.includes(t.tier));
  const bonusPickUnlocked = cg.personalPoints >= CLAN_GAMES_BONUS_PICK_POINTS;
  const canUseBonusPick =
    bonusPickUnlocked &&
    !cg.bonusPickRewardId &&
    CLAN_GAMES_TIERS.some((t) => totalPts >= t.requiredTeamPoints);

  const claimableTiersCount =
    cg.personalPoints > 0
      ? CLAN_GAMES_TIERS.filter(
          (t) => totalPts >= t.requiredTeamPoints && !cg.claimedTiers.includes(t.tier)
        ).length
      : 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-neutral-900 border border-emerald-400/25 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-950 via-neutral-900 to-sky-950 border-b border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/45 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-white">
                    Klan Oyunları · Mövsüm #{cg.seasonNumber}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-extrabold text-emerald-200 tabular-nums">
                    Şəxsi: {formatNumber(cg.personalPoints)} / {formatNumber(CLAN_GAMES_PERSONAL_CAP)}
                  </span>
                </div>
                <p className="text-xs text-neutral-300 mt-0.5">
                  Tapşırıqları tamamla, komanda xalını artır və 6 pillədən Kitab, Daş və Runalar seç!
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

          {/* Team Milestone Ladder Bar */}
          <div className="rounded-xl bg-neutral-950/80 border border-white/10 p-3 space-y-2 tabular-nums">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                Klan Toplam Xalı: {formatNumber(totalPts)} / {formatNumber(maxTeamPts)}
              </span>
              <span className="text-[11px] text-neutral-300">
                Şəxsi Hədəf (Bonus Seçim):{' '}
                <strong className={bonusPickUnlocked ? 'text-amber-300' : 'text-white'}>
                  {formatNumber(cg.personalPoints)}/{formatNumber(CLAN_GAMES_BONUS_PICK_POINTS)} ({personalPct}%)
                </strong>
              </span>
            </div>

            <div className="relative h-2.5 w-full rounded-full bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-sky-400 to-amber-300 transition-all duration-300"
                style={{ width: `${teamProgressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-6 gap-1 text-center text-[10px]">
              {CLAN_GAMES_TIERS.map((tier) => {
                const unlocked = totalPts >= tier.requiredTeamPoints;
                const claimed = cg.claimedTiers.includes(tier.tier);
                return (
                  <div
                    key={tier.tier}
                    className={`rounded-md py-1 px-1 border font-bold ${
                      claimed
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : unlocked
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : 'bg-neutral-900 border-white/10 text-neutral-500'
                    }`}
                  >
                    <div>Pillə {tier.roman}</div>
                    <div>{formatNumber(tier.requiredTeamPoints)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTab('challenges')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  tab === 'challenges'
                    ? 'bg-emerald-400 text-neutral-950'
                    : 'bg-neutral-800/80 text-neutral-300 hover:text-white'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                Tapşırıq Lövhəsi
                {cg.activeChallenge?.completed && (
                  <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('rewards')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  tab === 'rewards'
                    ? 'bg-amber-400 text-neutral-950'
                    : 'bg-neutral-800/80 text-neutral-300 hover:text-white'
                }`}
              >
                <Gift className="w-3.5 h-3.5" />
                Mükafat Pilləkəni
                {(claimableTiersCount > 0 || canUseBonusPick) && (
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-extrabold tabular-nums">
                    {claimableTiersCount + (canUseBonusPick ? 1 : 0)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('team')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  tab === 'team'
                    ? 'bg-sky-400 text-neutral-950'
                    : 'bg-neutral-800/80 text-neutral-300 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Komanda ({mates.length})
              </button>
            </div>

            {hasClaimedAllTiers && (
              <button
                type="button"
                onClick={onStartNewSeason}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-neutral-950 text-xs font-extrabold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Yeni Oyunlar Başlat
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-5 space-y-4">
          {tab === 'challenges' && (
            <div className="space-y-4">
              {/* Active Challenge Slot */}
              {cg.activeChallenge && activeDef ? (
                <div
                  className={`rounded-2xl border p-4 space-y-3 ${
                    cg.activeChallenge.completed
                      ? 'bg-gradient-to-r from-emerald-950/90 to-amber-950/70 border-emerald-400/50'
                      : 'bg-neutral-950/85 border-sky-400/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center">
                        <Swords className="w-4 h-4 text-emerald-300" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                          Aktiv Tapşırıq · +{activeDef.points} Xal
                        </div>
                        <h3 className="font-display text-base font-bold text-white">{activeDef.title}</h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {cg.activeChallenge.completed ? (
                        <button
                          type="button"
                          onClick={onCompleteChallenge}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-neutral-950 text-xs font-extrabold cursor-pointer shadow-lg"
                        >
                          <Check className="w-4 h-4" />
                          Xalı Təhvil Ver (+{activeDef.points})
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onAbandonChallenge}
                          className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-rose-500/25 border border-white/10 hover:border-rose-400/40 text-xs font-bold text-neutral-300 hover:text-rose-200 cursor-pointer"
                        >
                          İmtina et
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-neutral-300">{activeDef.desc}</p>

                  <div className="space-y-1 tabular-nums">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-neutral-400">İrəliləyiş</span>
                      <span className={cg.activeChallenge.completed ? 'text-emerald-300' : 'text-sky-300'}>
                        {formatNumber(cg.activeChallenge.progress)} / {formatNumber(cg.activeChallenge.target)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-neutral-800 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          cg.activeChallenge.completed ? 'bg-emerald-400' : 'bg-sky-400'
                        }`}
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((cg.activeChallenge.progress / Math.max(1, cg.activeChallenge.target)) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-neutral-950/65 border border-dashed border-white/20 p-4 text-center text-xs text-neutral-300">
                  Hazırda aktiv Klan Oyunları tapşırığın yoxdur. Aşağıdakı lövhədən birini seçib xal toplamağa başla!
                </div>
              )}

              {/* Challenge Board */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-400 mb-2.5">
                  Mövcud Tapşırıqlar Lövhəsi
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {boardDefs.map((ch) => {
                    const cat = CATEGORY_LABELS[ch.category];
                    const isCurrent = cg.activeChallenge?.id === ch.id;
                    const atCap = cg.personalPoints >= CLAN_GAMES_PERSONAL_CAP;
                    return (
                      <div
                        key={ch.id}
                        className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 ${
                          isCurrent
                            ? 'bg-emerald-950/35 border-emerald-400/50'
                            : 'bg-neutral-950/80 border-white/10'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${cat.badge}`}>
                              {cat.label}
                            </span>
                            <span className="text-xs font-extrabold text-amber-300 tabular-nums">
                              +{ch.points} xal
                            </span>
                          </div>
                          <h4 className="font-display text-sm font-bold text-white">{ch.title}</h4>
                          <p className="text-xs text-neutral-300 leading-snug">{ch.desc}</p>
                        </div>

                        <button
                          type="button"
                          disabled={Boolean(cg.activeChallenge) || atCap}
                          onClick={() => onStartChallenge(ch.id)}
                          className={`w-full py-2 rounded-xl text-xs font-extrabold transition-colors ${
                            isCurrent
                              ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 cursor-default'
                              : cg.activeChallenge || atCap
                              ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                              : 'bg-emerald-400 hover:bg-emerald-300 text-neutral-950 cursor-pointer'
                          }`}
                        >
                          {isCurrent
                            ? 'Aktivdir'
                            : atCap
                            ? 'Şəxsi limit doldu'
                            : cg.activeChallenge
                            ? 'Əvvəl aktiv tapşırığı bitir'
                            : 'Tapşırığı Götür'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'rewards' && (
            <div className="space-y-4">
              {cg.personalPoints === 0 && (
                <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-4 py-3 text-xs text-amber-200 font-semibold">
                  Mükafat pillələrini götürmək üçün ən azı 1 Klan Oyunları tapşırığını tamamla!
                </div>
              )}

              {/* Bonus Pick Banner */}
              <div
                className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                  cg.bonusPickRewardId
                    ? 'bg-emerald-950/40 border-emerald-400/40'
                    : canUseBonusPick
                    ? 'bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 border-amber-400/50'
                    : 'bg-neutral-950/75 border-white/10'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Award className={`w-5 h-5 ${bonusPickUnlocked ? 'text-amber-300' : 'text-neutral-500'}`} />
                  <div>
                    <div className="text-xs font-extrabold text-white">
                      Bonus Mükafat Seçimi (1 500 Şəxsi Xal)
                    </div>
                    <div className="text-[11px] text-neutral-300">
                      {cg.bonusPickRewardId
                        ? `Əlavə mükafat seçilib və alındı (Pillə ${cg.bonusPickTier})`
                        : bonusPickUnlocked
                        ? 'Açıq olan istənilən pillədən əlavə 1 mükafat daha seçə bilərsən!'
                        : `Kilidi açmaq üçün daha ${formatNumber(CLAN_GAMES_BONUS_PICK_POINTS - cg.personalPoints)} şəxsi xal topla.`}
                    </div>
                  </div>
                </div>

                {canUseBonusPick && (
                  <button
                    type="button"
                    onClick={() => setBonusPickMode((v) => !v)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                      bonusPickMode
                        ? 'bg-rose-500 text-white'
                        : 'bg-amber-400 hover:bg-amber-300 text-neutral-950'
                    }`}
                  >
                    {bonusPickMode ? 'Bonus Seçimi Ləğv Et' : 'Bonus Seçimi Aktivləşdir'}
                  </button>
                )}
              </div>

              {/* 6-Tier Reward Ladder */}
              <div className="space-y-3">
                {CLAN_GAMES_TIERS.map((tier) => {
                  const unlocked = totalPts >= tier.requiredTeamPoints;
                  const claimed = cg.claimedTiers.includes(tier.tier);
                  const selectedId = cg.selectedTierRewards[tier.tier] ?? tier.choices[0].id;
                  const canClaimTier = unlocked && !claimed && cg.personalPoints > 0;

                  return (
                    <div
                      key={tier.tier}
                      className={`rounded-2xl border p-4 space-y-3 ${
                        claimed
                          ? 'bg-emerald-950/30 border-emerald-400/35'
                          : unlocked
                          ? 'bg-neutral-950/85 border-amber-400/40'
                          : 'bg-neutral-950/50 border-white/10 opacity-75'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-neutral-800 border border-white/10 text-xs font-extrabold text-white">
                            Pillə {tier.roman}
                          </span>
                          <span className="text-xs font-bold text-neutral-300 tabular-nums">
                            Tələb: {formatNumber(tier.requiredTeamPoints)} Klan Xalı
                          </span>
                        </div>

                        {claimed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-300">
                            <Check className="w-4 h-4" />
                            Alındı
                          </span>
                        ) : !unlocked ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-neutral-400">
                            <Lock className="w-3.5 h-3.5" />
                            Kilidli
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!canClaimTier}
                            onClick={() => onClaimTier(tier.tier)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                              canClaimTier
                                ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950 cursor-pointer'
                                : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                            }`}
                          >
                            Seçiləni Al
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {tier.choices.map((choice) => {
                          const isSelected = selectedId === choice.id;
                          const isBonusPicked =
                            cg.bonusPickTier === tier.tier && cg.bonusPickRewardId === choice.id;
                          const canSelectBonusHere =
                            bonusPickMode && unlocked && claimed && !isSelected && !cg.bonusPickRewardId;

                          return (
                            <button
                              key={choice.id}
                              type="button"
                              disabled={!canSelectBonusHere && claimed}
                              onClick={() => {
                                if (canSelectBonusHere) {
                                  onClaimBonusPick(tier.tier, choice.id);
                                  setBonusPickMode(false);
                                } else if (!claimed) {
                                  onSelectTierReward(tier.tier, choice.id);
                                }
                              }}
                              className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-all ${
                                canSelectBonusHere
                                  ? 'bg-fuchsia-500/20 border-fuchsia-400 ring-1 ring-fuchsia-300 cursor-pointer hover:brightness-110'
                                  : isBonusPicked
                                  ? 'bg-fuchsia-500/20 border-fuchsia-400/60 text-fuchsia-100'
                                  : isSelected
                                  ? 'bg-amber-500/20 border-amber-400/65 text-white'
                                  : 'bg-neutral-900/80 border-white/10 text-neutral-300 hover:border-white/25'
                              } ${!claimed || canSelectBonusHere ? 'cursor-pointer' : 'cursor-default'}`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {renderRewardIcon(choice)}
                                <span className="text-xs font-bold truncate">{choice.label}</span>
                              </div>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                              )}
                              {isBonusPicked && (
                                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-fuchsia-400 text-neutral-950 shrink-0">
                                  BONUS
                                </span>
                              )}
                              {canSelectBonusHere && (
                                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-fuchsia-300 text-neutral-950 shrink-0">
                                  +AL
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'team' && (
            <div className="space-y-2.5">
              <div className="rounded-xl bg-neutral-950/75 border border-white/10 px-4 py-3 text-xs text-neutral-300">
                Hər dəfə sən bir tapşırığı tamamladıqda klan üzvləri də aktivləşir və ümumi komanda xalına əlavə dəstək verir.
              </div>
              <div className="divide-y divide-white/10 rounded-2xl bg-neutral-950/80 border border-white/10 overflow-hidden tabular-nums">
                {mates.map((m, idx) => (
                  <div
                    key={m.name}
                    className={`flex items-center justify-between px-4 py-3 ${
                      m.isPlayer ? 'bg-emerald-500/12' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 text-xs font-extrabold text-neutral-400">#{idx + 1}</span>
                      <div>
                        <div className={`text-sm font-bold ${m.isPlayer ? 'text-emerald-300' : 'text-white'}`}>
                          {m.name}
                        </div>
                        <div className="text-[11px] text-neutral-400">{m.role}</div>
                      </div>
                    </div>
                    <div className="text-sm font-extrabold text-amber-300">
                      {formatNumber(m.points)} xal
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
