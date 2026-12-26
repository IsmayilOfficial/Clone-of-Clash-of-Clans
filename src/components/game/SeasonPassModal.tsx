import {
  Check,
  Coins,
  Crown,
  Droplet,
  Flame,
  Gem,
  Lock,
  Sparkles,
  Swords,
  Ticket,
  Trophy,
  X,
} from 'lucide-react';
import {
  createInitialSeasonPassState,
  formatNumber,
  getUnclaimedSeasonPassCount,
  SEASON_PASS_GOLD_COST_GEMS,
  SEASON_PASS_MAX_POINTS,
  SEASON_PASS_TIERS,
} from '../../game/config';
import type { GameState, KingSkinId, QueenSkinId, SeasonPassReward } from '../../game/types';

interface SeasonPassModalProps {
  state: GameState;
  onUnlockGoldPass: () => void;
  onClaimReward: (tier: number, track: 'free' | 'gold') => void;
  onClaimAll: () => void;
  onClose: () => void;
}

export function SeasonPassModal({
  state,
  onUnlockGoldPass,
  onClaimReward,
  onClaimAll,
  onClose,
}: SeasonPassModalProps) {
  const pass = state.seasonPass ?? createInitialSeasonPassState();
  const unclaimedCount = getUnclaimedSeasonPassCount(pass);
  const progressPct = Math.min(100, Math.round((pass.points / SEASON_PASS_MAX_POINTS) * 100));
  const unlockedKing = state.unlockedKingSkins ?? ['classic'];
  const unlockedQueen = state.unlockedQueenSkins ?? ['classic'];

  const renderRewardIcon = (reward: SeasonPassReward) => {
    switch (reward.kind) {
      case 'gold':
        return <Coins className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'elixir':
        return <Droplet className="w-4 h-4 text-fuchsia-400 shrink-0" />;
      case 'dark_elixir':
        return <Flame className="w-4 h-4 text-purple-300 shrink-0" />;
      case 'gems':
        return <Gem className="w-4 h-4 text-emerald-300 shrink-0" />;
      case 'magic_item':
        return <Sparkles className="w-4 h-4 text-sky-300 shrink-0" />;
      case 'king_skin':
      case 'queen_skin':
        return <Crown className="w-4 h-4 text-amber-300 shrink-0" />;
    }
  };

  const renderRewardNote = (reward: SeasonPassReward) => {
    if (reward.kind === 'king_skin' && reward.skinId && unlockedKing.includes(reward.skinId as KingSkinId)) {
      return `Artıq var → +${reward.fallbackGems ?? 50} Daş`;
    }
    if (reward.kind === 'queen_skin' && reward.skinId && unlockedQueen.includes(reward.skinId as QueenSkinId)) {
      return `Artıq var → +${reward.fallbackGems ?? 50} Daş`;
    }
    return null;
  };

  const renderRewardCell = (
    tierNum: number,
    track: 'free' | 'gold',
    reward: SeasonPassReward,
    unlockedByPoints: boolean
  ) => {
    const isGold = track === 'gold';
    const isClaimed = isGold ? pass.claimedGold.includes(tierNum) : pass.claimedFree.includes(tierNum);
    const lockedByPass = isGold && !pass.goldPassUnlocked;
    const canClaim = unlockedByPoints && !lockedByPass && !isClaimed;
    const note = renderRewardNote(reward);

    return (
      <div
        className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition-colors min-w-0 ${
          isClaimed
            ? 'bg-emerald-500/12 border-emerald-400/35'
            : canClaim
            ? isGold
              ? 'bg-amber-500/20 border-amber-400/55'
              : 'bg-sky-500/18 border-sky-400/45'
            : lockedByPass
            ? 'bg-neutral-950/60 border-white/8 opacity-65'
            : 'bg-neutral-900/70 border-white/10 opacity-75'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isGold ? 'bg-amber-500/20 border border-amber-400/35' : 'bg-white/8 border border-white/10'
            }`}
          >
            {renderRewardIcon(reward)}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-white truncate">{reward.label}</div>
            {note && <div className="text-[9px] text-emerald-300 truncate">{note}</div>}
          </div>
        </div>

        {isClaimed ? (
          <span className="w-6 h-6 rounded-full bg-emerald-500/25 text-emerald-300 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" />
          </span>
        ) : lockedByPass ? (
          <Lock className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
        ) : canClaim ? (
          <button
            type="button"
            onClick={() => onClaimReward(tierNum, track)}
            className={`px-2 py-1 rounded-lg text-[10px] font-extrabold shrink-0 cursor-pointer transition-transform active:scale-95 ${
              isGold
                ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950'
                : 'bg-sky-400 hover:bg-sky-300 text-neutral-950'
            }`}
          >
            Al
          </button>
        ) : (
          <span className="text-[10px] font-semibold text-neutral-500 shrink-0">Bağlı</span>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-neutral-950 border border-amber-400/35 shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-4 sm:px-6 py-4 bg-gradient-to-r from-amber-950 via-neutral-900 to-indigo-950 border-b border-white/10 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shrink-0">
                <Ticket className="w-6 h-6 text-neutral-950" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                    Mövsüm Bileti · Mövsüm {pass.seasonNumber}
                  </h2>
                  {pass.goldPassUnlocked && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/45 text-[10px] font-extrabold text-amber-200">
                      <Crown className="w-3 h-3" />
                      Qızıl Bilet Aktiv
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
                  {formatNumber(pass.points)} / {formatNumber(SEASON_PASS_MAX_POINTS)} xal ({progressPct}%)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/10 text-neutral-300 hover:text-white cursor-pointer shrink-0"
              aria-label="Bağla"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-2.5 w-full rounded-full bg-neutral-900/90 border border-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Actions Row */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-neutral-300">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/8 border border-white/10">
                <Swords className="w-3 h-3 text-rose-300" />
                Hücum: +15/★ +20
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/8 border border-white/10">
                <Sparkles className="w-3 h-3 text-amber-300" />
                Tikinti: +20
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/8 border border-white/10">
                <Trophy className="w-3 h-3 text-sky-300" />
                Tapşırıq: +35 / +60
              </span>
            </div>

            <div className="flex items-center gap-2">
              {unclaimedCount > 0 && (
                <button
                  type="button"
                  onClick={onClaimAll}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-extrabold cursor-pointer shadow transition-transform active:scale-95"
                >
                  Hamısını al ({unclaimedCount})
                </button>
              )}
              {!pass.goldPassUnlocked && (
                <button
                  type="button"
                  onClick={onUnlockGoldPass}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-neutral-950 text-xs font-extrabold cursor-pointer shadow-lg transition-transform active:scale-95 tabular-nums"
                >
                  <Crown className="w-3.5 h-3.5" />
                  Qızıl Bilet · {SEASON_PASS_GOLD_COST_GEMS} Daş
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Column Labels */}
        <div className="grid grid-cols-[54px_1fr_1fr] gap-2 px-4 sm:px-6 py-2 bg-neutral-900 border-b border-white/10 text-[10px] font-extrabold uppercase tracking-wide shrink-0">
          <span className="text-neutral-400 text-center">Mərhələ</span>
          <span className="text-sky-300">Pulsuz Sıra</span>
          <span className="text-amber-300 flex items-center gap-1">
            <Crown className="w-3 h-3" />
            Qızıl Bilet Sırası
          </span>
        </div>

        {/* Tier Rows */}
        <div className="flex-1 overflow-y-auto thin-scroll p-3 sm:p-4 space-y-2">
          {SEASON_PASS_TIERS.map((tier) => {
            const reached = pass.points >= tier.requiredPoints;
            return (
              <div
                key={tier.tier}
                className={`grid grid-cols-[54px_1fr_1fr] gap-2 items-center p-2 rounded-2xl border ${
                  reached
                    ? 'bg-neutral-900/95 border-amber-400/25'
                    : 'bg-neutral-950/75 border-white/8'
                }`}
              >
                <div className="flex flex-col items-center justify-center">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-display text-sm font-extrabold tabular-nums ${
                      reached
                        ? 'bg-amber-400 text-neutral-950 shadow'
                        : 'bg-neutral-800 text-neutral-400 border border-white/10'
                    }`}
                  >
                    {tier.tier}
                  </span>
                  <span className="text-[9px] text-neutral-400 tabular-nums mt-0.5">
                    {tier.requiredPoints}x
                  </span>
                </div>

                {renderRewardCell(tier.tier, 'free', tier.free, reached)}
                {renderRewardCell(tier.tier, 'gold', tier.gold, reached)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
