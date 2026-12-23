import { useState } from 'react';
import { Award, CheckCircle2, Coins, Droplet, Gem, Gift, ShieldAlert, Sparkles, Star, X } from 'lucide-react';
import { ACHIEVEMENT_DEFS, DAILY_QUEST_DEFS, formatNumber, MAGIC_ITEM_DEFS } from '../../game/config';
import type { GameState } from '../../game/types';

interface QuestsDrawerProps {
  state: GameState;
  onClaimDaily: (questId: string) => void;
  onClaimAchievement: (achId: string) => void;
  onClaimStarBonus: () => void;
  onStartDefenseTest: () => void;
  onClose: () => void;
}

export function QuestsDrawer({
  state,
  onClaimDaily,
  onClaimAchievement,
  onClaimStarBonus,
  onStartDefenseTest,
  onClose,
}: QuestsDrawerProps) {
  const [tab, setTab] = useState<'daily' | 'achievements' | 'defense'>('daily');
  const starReady = state.starBonusStars >= 5;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[84vh] flex flex-col bg-neutral-900 border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Tapşırıqlar və Nailiyyətlər</h2>
            <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
              Qazanılan qələbə: {state.wins} · Müdafiə zəfəri: {state.stats.defensesWon} · Ümumi ulduz: {state.stats.totalStarsEarned}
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

        {/* Star Bonus Chest Banner */}
        <div className="mx-5 mt-4 p-3.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-amber-400/10 to-emerald-500/15 border border-amber-400/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/25 border border-amber-300/40 flex items-center justify-center shrink-0">
              <Gift className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Ulduz Bonusu Sandığı</div>
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      state.starBonusStars >= n ? 'fill-amber-400 text-amber-300' : 'text-neutral-600'
                    }`}
                  />
                ))}
                <span className="ml-1.5 text-xs text-neutral-300 tabular-nums">
                  {Math.min(5, state.starBonusStars)}/5
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!starReady}
            onClick={onClaimStarBonus}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
              starReady
                ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950 cursor-pointer shadow-lg'
                : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
            }`}
          >
            {starReady ? 'Sandığı aç (+25 daş + Sehrli əşya)' : '5 ulduz topla'}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1.5 px-5 py-3 mt-2 border-b border-white/10">
          <button
            type="button"
            onClick={() => setTab('daily')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'daily' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            Gündəlik
          </button>
          <button
            type="button"
            onClick={() => setTab('achievements')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'achievements' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            Nailiyyətlər
          </button>
          <button
            type="button"
            onClick={() => setTab('defense')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'defense' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            Müdafiə sınağı
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-3">
          {tab === 'daily' &&
            DAILY_QUEST_DEFS.map((q) => {
              const current = q.getValue(state);
              const claimed = state.dailyQuests.claimedIds.includes(q.id);
              const complete = current >= q.target;
              const pct = Math.min(100, (current / q.target) * 100);
              return (
                <div
                  key={q.id}
                  className="rounded-xl bg-neutral-800/75 border border-white/10 p-3.5 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-sm font-bold text-white">{q.title}</h3>
                      <p className="text-xs text-neutral-400">{q.desc}</p>
                    </div>
                    {claimed ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Alındı
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!complete}
                        onClick={() => onClaimDaily(q.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
                          complete
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 cursor-pointer'
                            : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                        }`}
                      >
                        Al
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-300">
                    <span>{Math.min(q.target, current)} / {q.target}</span>
                    <div className="flex items-center gap-3 flex-wrap justify-end">
                      <span className="flex items-center gap-0.5 text-amber-300"><Coins className="w-3 h-3" />{formatNumber(q.rewardGold)}</span>
                      <span className="flex items-center gap-0.5 text-fuchsia-300"><Droplet className="w-3 h-3" />{formatNumber(q.rewardElixir)}</span>
                      <span className="flex items-center gap-0.5 text-emerald-300"><Gem className="w-3 h-3" />{q.rewardGems}</span>
                      {q.rewardMagicItem && (
                        <span className="flex items-center gap-0.5 font-semibold" style={{ color: MAGIC_ITEM_DEFS[q.rewardMagicItem].accent }}>
                          <Sparkles className="w-3 h-3" />+1 {MAGIC_ITEM_DEFS[q.rewardMagicItem].name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-neutral-900 overflow-hidden">
                    <div className="h-full bg-amber-400 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}

          {tab === 'achievements' &&
            ACHIEVEMENT_DEFS.map((a) => {
              const current = a.getValue(state);
              const claimed = state.stats.claimedAchievements.includes(a.id);
              const complete = current >= a.target;
              const pct = Math.min(100, (current / a.target) * 100);
              return (
                <div
                  key={a.id}
                  className="rounded-xl bg-neutral-800/75 border border-white/10 p-3.5 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <Award className={`w-5 h-5 mt-0.5 shrink-0 ${complete ? 'text-amber-300' : 'text-neutral-500'}`} />
                      <div>
                        <h3 className="font-display text-sm font-bold text-white">{a.title}</h3>
                        <p className="text-xs text-neutral-400">{a.desc}</p>
                      </div>
                    </div>
                    {claimed ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Alındı
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!complete}
                        onClick={() => onClaimAchievement(a.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
                          complete
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 cursor-pointer'
                            : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                        }`}
                      >
                        Mükafat
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-300">
                    <span>{Math.min(a.target, current)} / {a.target}</span>
                    <div className="flex items-center gap-3 flex-wrap justify-end">
                      <span className="flex items-center gap-0.5 text-amber-300"><Coins className="w-3 h-3" />{formatNumber(a.rewardGold)}</span>
                      <span className="flex items-center gap-0.5 text-fuchsia-300"><Droplet className="w-3 h-3" />{formatNumber(a.rewardElixir)}</span>
                      <span className="flex items-center gap-0.5 text-emerald-300"><Gem className="w-3 h-3" />{a.rewardGems}</span>
                      {a.rewardMagicItem && (
                        <span className="flex items-center gap-0.5 font-semibold" style={{ color: MAGIC_ITEM_DEFS[a.rewardMagicItem].accent }}>
                          <Sparkles className="w-3 h-3" />+1 {MAGIC_ITEM_DEFS[a.rewardMagicItem].name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-neutral-900 overflow-hidden">
                    <div className="h-full bg-emerald-400 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}

          {tab === 'defense' && (
            <div className="rounded-xl bg-neutral-800/80 border border-white/10 p-5 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center">
                <ShieldAlert className="w-7 h-7 text-rose-300" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">Kənd Müdafiəsini Sına</h3>
              <p className="text-sm text-neutral-300 max-w-md mx-auto leading-relaxed">
                Düşmən Barbar, Oxçu, Nəhəng və Divar Sındıran dalğası canlı olaraq sənin qurduğun kəndə hücum edəcək. Top, Oxçu Qülləsi, Minomyot və Divarların necə müdafiə etdiyini izlə!
              </p>
              <div className="text-xs text-amber-300 font-semibold tabular-nums">
                Dəf etmə mükafatı: +900 qızıl · +700 eliksir · +10 daş
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartDefenseTest();
                }}
                className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-extrabold transition-colors cursor-pointer"
              >
                Hücumu qəbul et
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
