import { ChevronRight, Coins, Crown, Droplet, Flame, Gem, Sparkles, Ticket } from 'lucide-react';
import {
  createInitialSeasonPassState,
  formatNumber,
  getNextSeasonPassTier,
  getUnclaimedSeasonPassCount,
  SEASON_PASS_MAX_POINTS,
  SEASON_PASS_TIERS,
} from '../../game/config';
import type { SeasonPassReward, SeasonPassState } from '../../game/types';

interface SeasonPassHudTrackerProps {
  seasonPass?: SeasonPassState;
  onOpen: () => void;
}

export function SeasonPassHudTracker({ seasonPass, onOpen }: SeasonPassHudTrackerProps) {
  const pass = seasonPass ?? createInitialSeasonPassState();
  const { currentTierNumber, nextTier, overallPct } = getNextSeasonPassTier(pass);
  const unclaimed = getUnclaimedSeasonPassCount(pass);

  const previewReward: SeasonPassReward | null = nextTier
    ? pass.goldPassUnlocked
      ? nextTier.gold
      : nextTier.free
    : null;

  const renderRewardIcon = (reward: SeasonPassReward) => {
    switch (reward.kind) {
      case 'gold':
        return <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      case 'elixir':
        return <Droplet className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />;
      case 'dark_elixir':
        return <Flame className="w-3.5 h-3.5 text-purple-300 shrink-0" />;
      case 'gems':
        return <Gem className="w-3.5 h-3.5 text-emerald-300 shrink-0" />;
      case 'magic_item':
        return <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />;
      case 'king_skin':
      case 'queen_skin':
        return <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />;
    }
  };

  return (
    <div className="relative z-20 px-2.5 sm:px-4 pt-1.5 pb-1 shrink-0 pointer-events-none">
      <button
        type="button"
        onClick={onOpen}
        className="pointer-events-auto group w-full max-w-4xl mx-auto flex items-center justify-between gap-2.5 sm:gap-4 rounded-xl bg-neutral-950/88 hover:bg-neutral-900/95 backdrop-blur-md border border-amber-400/35 hover:border-amber-300/60 px-2.5 sm:px-3.5 py-1.5 shadow-lg transition-all cursor-pointer"
        aria-label="Mövsüm Biletini aç"
      >
        {/* Left: Season badge + Tier */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow">
            {pass.goldPassUnlocked ? (
              <Crown className="w-4 h-4 text-neutral-950" />
            ) : (
              <Ticket className="w-4 h-4 text-neutral-950" />
            )}
          </div>
          <div className="text-left leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] sm:text-xs font-extrabold text-white whitespace-nowrap">
                Mövsüm {pass.seasonNumber}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-300/40 text-[9px] font-extrabold text-amber-200 tabular-nums">
                M{currentTierNumber}/{SEASON_PASS_TIERS.length}
              </span>
            </div>
            <div className="text-[10px] text-neutral-300 tabular-nums">
              {nextTier
                ? `${formatNumber(pass.points)} / ${formatNumber(nextTier.requiredPoints)} xal`
                : `${formatNumber(pass.points)} / ${formatNumber(SEASON_PASS_MAX_POINTS)} · MAKS`}
            </div>
          </div>
        </div>

        {/* Center: Progress bar with milestone pips */}
        <div className="flex-1 min-w-[70px] flex flex-col gap-1">
          <div className="relative h-2 w-full rounded-full bg-neutral-800 border border-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500 transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
            {SEASON_PASS_TIERS.slice(0, -1).map((tier) => {
              const leftPct = (tier.requiredPoints / SEASON_PASS_MAX_POINTS) * 100;
              return (
                <span
                  key={tier.tier}
                  className="absolute top-0 bottom-0 w-px bg-neutral-950/75"
                  style={{ left: `${leftPct}%` }}
                />
              );
            })}
          </div>
        </div>

        {/* Right: Next reward preview + Unclaimed badge */}
        <div className="flex items-center gap-2 shrink-0">
          {unclaimed > 0 ? (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500 text-neutral-950 text-[10px] sm:text-[11px] font-extrabold shadow tabular-nums animate-pulse">
              <Sparkles className="w-3 h-3" />
              {unclaimed} hazır
            </span>
          ) : previewReward ? (
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/8 border border-white/10 text-[11px] font-bold text-neutral-100">
              {renderRewardIcon(previewReward)}
              <span className="truncate max-w-[105px]">{previewReward.label}</span>
            </div>
          ) : (
            <span className="hidden sm:inline text-[11px] font-bold text-emerald-300">Tamamlandı</span>
          )}
          <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-amber-300 transition-colors" />
        </div>
      </button>
    </div>
  );
}
