import { useState } from 'react';
import {
  Coins,
  Droplet,
  Film,
  Flame,
  Gem,
  Gift,
  Lock,
  Map,
  Play,
  Share2,
  Star,
  Swords,
  X,
} from 'lucide-react';
import { GOBLIN_CAMPAIGN_STAGES } from '../../game/campaign';
import { formatNumber } from '../../game/config';
import type { BattleReplay, GameState, GoblinStage } from '../../game/types';

interface CampaignModalProps {
  state: GameState;
  initialTab?: 'map' | 'replays';
  onAttackStage: (stage: GoblinStage) => void;
  onClaimChest: (stageId: string) => void;
  onWatchReplay: (replay: BattleReplay) => void;
  onShareReplayToClan: (replay: BattleReplay) => void;
  onClose: () => void;
}

export function CampaignModal({
  state,
  initialTab = 'map',
  onAttackStage,
  onClaimChest,
  onWatchReplay,
  onShareReplayToClan,
  onClose,
}: CampaignModalProps) {
  const [tab, setTab] = useState<'map' | 'replays'>(initialTab);

  const totalStars = GOBLIN_CAMPAIGN_STAGES.reduce(
    (sum, s) => sum + (state.campaignProgress[s.id] || 0),
    0
  );
  const maxStars = GOBLIN_CAMPAIGN_STAGES.length * 3;
  const unclaimedChests = GOBLIN_CAMPAIGN_STAGES.filter(
    (s) =>
      (state.campaignProgress[s.id] || 0) >= 3 &&
      !state.campaignClaimedChests.includes(s.id)
  ).length;

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-neutral-900 border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10 bg-gradient-to-r from-emerald-950/70 via-neutral-900 to-amber-950/40">
          <div>
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Map className="w-5 h-5 text-emerald-400" />
              Qoblin Xəritəsi və Təkrarlar
            </h2>
            <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
              Kampaniya ulduzları: {totalStars} / {maxStars} · Qeydə alınmış döyüş: {state.battleReplays.length}
            </p>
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

        {/* Tabs */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-white/10">
          <button
            type="button"
            onClick={() => setTab('map')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'map'
                ? 'bg-emerald-500 text-neutral-950'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            Qoblin Xəritəsi
            {unclaimedChests > 0 && (
              <span className="ml-0.5 min-w-4 h-4 px-1 rounded-full bg-amber-400 text-neutral-950 text-[10px] font-extrabold flex items-center justify-center">
                {unclaimedChests}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('replays')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'replays'
                ? 'bg-amber-500 text-neutral-950'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            Döyüş Təkrarları ({state.battleReplays.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto thin-scroll p-5">
          {tab === 'map' ? (
            <div className="relative space-y-3">
              {/* Winding campaign road line */}
              <div
                className="hidden sm:block absolute left-[28px] top-6 bottom-6 w-0.5 bg-gradient-to-b from-emerald-500/70 via-amber-400/60 to-rose-500/60 pointer-events-none"
                aria-hidden="true"
              />

              {GOBLIN_CAMPAIGN_STAGES.map((stage, idx) => {
                const stars = state.campaignProgress[stage.id] || 0;
                const prevStage = idx > 0 ? GOBLIN_CAMPAIGN_STAGES[idx - 1] : null;
                const unlocked = !prevStage || (state.campaignProgress[prevStage.id] || 0) >= 1;
                const chestClaimed = state.campaignClaimedChests.includes(stage.id);
                const chestReady = stars >= 3 && !chestClaimed;

                return (
                  <div
                    key={stage.id}
                    className={`relative sm:pl-14 transition-all ${
                      unlocked ? 'opacity-100' : 'opacity-65'
                    }`}
                  >
                    {/* Map Node Marker */}
                    <div
                      className={`hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-2 items-center justify-center font-display font-extrabold text-sm shadow-lg ${
                        stars >= 3
                          ? 'bg-amber-400 border-amber-200 text-neutral-950'
                          : unlocked
                          ? 'bg-emerald-600 border-emerald-300 text-white'
                          : 'bg-neutral-800 border-white/15 text-neutral-500'
                      }`}
                    >
                      {unlocked ? stage.order : <Lock className="w-4 h-4" />}
                    </div>

                    <div
                      className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                        stars >= 3
                          ? 'bg-amber-500/10 border-amber-400/35'
                          : unlocked
                          ? 'bg-neutral-800/80 border-white/10'
                          : 'bg-neutral-900/60 border-white/5'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide">
                            Mərhələ {stage.order} · {stage.region}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/10 text-neutral-200">
                            TH {stage.thLevel} · {stage.difficultyLabel}
                          </span>
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-white mt-0.5">
                          {stage.name}
                        </h3>

                        {/* Stars */}
                        <div className="flex items-center gap-1 mt-1.5">
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`w-4 h-4 ${
                                stars >= n
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-neutral-600'
                              }`}
                            />
                          ))}
                          <span className="ml-2 text-xs text-neutral-400 tabular-nums">
                            {stars === 0 ? 'Fəth edilməyib' : `${stars} ulduz`}
                          </span>
                        </div>

                        {/* Loot row */}
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs tabular-nums">
                          <span className="flex items-center gap-1 text-amber-300 font-semibold">
                            <Coins className="w-3.5 h-3.5" />
                            {formatNumber(stage.rewardGold)}
                          </span>
                          <span className="flex items-center gap-1 text-fuchsia-300 font-semibold">
                            <Droplet className="w-3.5 h-3.5" />
                            {formatNumber(stage.rewardElixir)}
                          </span>
                          <span className="flex items-center gap-1 text-purple-300 font-semibold">
                            <Flame className="w-3.5 h-3.5" />
                            {formatNumber(stage.rewardDarkElixir)}
                          </span>
                          {stars === 0 && (
                            <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                              <Gem className="w-3.5 h-3.5" />+{stage.rewardGemsFirstWin} ilk qələbə
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {chestReady && (
                          <button
                            type="button"
                            onClick={() => onClaimChest(stage.id)}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer animate-pulse"
                          >
                            <Gift className="w-4 h-4" />
                            +{stage.chestGems3Star} Daş
                          </button>
                        )}
                        {chestClaimed && (
                          <span className="text-[11px] font-semibold text-emerald-300 px-2">
                            Sandıq alındı
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => onAttackStage(stage)}
                          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold ${
                            unlocked
                              ? 'bg-gradient-to-r from-rose-600 to-amber-500 hover:brightness-110 text-white cursor-pointer'
                              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                          }`}
                        >
                          {unlocked ? <Swords className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          {unlocked ? (stars >= 3 ? 'Yenidən' : 'Hücum et') : 'Bağlıdır'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : state.battleReplays.length === 0 ? (
            <div className="py-14 text-center">
              <Film className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
              <h3 className="font-display text-base font-bold text-white">
                Hələlik döyüş təkrarı yoxdur
              </h3>
              <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                İstənilən hücum, müdafiə testi, Qoblin mərhələsi və ya Klan Müharibəsi döyüşündən sonra təkrar avtomatik burada saxlanacaq.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {state.battleReplays.map((replay) => {
                const modeLabel =
                  replay.mode === 'campaign'
                    ? 'Qoblin'
                    : replay.mode === 'war'
                    ? 'Müharibə'
                    : replay.mode === 'defense'
                    ? 'Müdafiə'
                    : 'Hücum';

                return (
                  <div
                    key={replay.id}
                    className="rounded-2xl bg-neutral-800/75 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            replay.victory
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {modeLabel} · {replay.victory ? 'Qələbə' : 'Məğlubiyyət'}
                        </span>
                        <span className="text-[11px] text-neutral-500 tabular-nums">
                          {formatTime(replay.createdAt)} · {Math.round(replay.durationSec)}s
                        </span>
                      </div>

                      <h3 className="font-display text-base font-bold text-white mt-1 truncate">
                        {replay.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs tabular-nums">
                        <span className="flex items-center gap-0.5">
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                replay.stars >= n
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-neutral-600'
                              }`}
                            />
                          ))}
                        </span>
                        <span className="text-neutral-300 font-semibold">
                          {replay.destructionPct}% dağıntı
                        </span>
                        <span className="text-amber-300 font-semibold">
                          +{formatNumber(replay.goldEarned)} qızıl
                        </span>
                        <span className="text-fuchsia-300 font-semibold">
                          +{formatNumber(replay.elixirEarned)} eliksir
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onShareReplayToClan(replay)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-100 text-xs font-bold cursor-pointer"
                        title="Klan söhbətində paylaş"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        Paylaş
                      </button>
                      <button
                        type="button"
                        onClick={() => onWatchReplay(replay)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        İzlə
                      </button>
                    </div>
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
