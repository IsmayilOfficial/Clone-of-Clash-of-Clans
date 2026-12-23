import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Crown,
  Droplet,
  FlaskConical,
  Gem,
  Hammer,
  History,
  Medal,
  Search,
  Shield,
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
import { formatNumber, getTownHallLevel, MAGIC_ITEM_DEFS, MAX_MAGIC_ITEM_STACK } from '../../game/config';
import {
  getLeagueForTrophies,
  RIVAL_CLANS,
  WAR_MEDAL_SHOP,
  type MedalShopItem,
} from '../../game/warLeague';
import type { GameState, WarTargetSlot } from '../../game/types';

interface ClanWarModalProps {
  state: GameState;
  onStartMatchmaking: () => void;
  onFinishMatchmaking: () => void;
  onAttackSlot: (slot: WarTargetSlot) => void;
  onClaimWarRewards: () => void;
  onBuyMedalItem: (item: MedalShopItem) => void;
  onClose: () => void;
}

export function ClanWarModal({
  state,
  onStartMatchmaking,
  onFinishMatchmaking,
  onAttackSlot,
  onClaimWarRewards,
  onBuyMedalItem,
  onClose,
}: ClanWarModalProps) {
  const [tab, setTab] = useState<'war' | 'shop' | 'history'>('war');
  const [scanIdx, setScanIdx] = useState(0);
  const finishRef = useRef(onFinishMatchmaking);

  useEffect(() => {
    finishRef.current = onFinishMatchmaking;
  }, [onFinishMatchmaking]);

  const war = state.warLeague;
  const thLevel = getTownHallLevel(state.buildings);
  const league = getLeagueForTrophies(state.trophies);
  const hasBuildersBusy = state.buildings.some((b) => b.buildEndsAt !== null);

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

              {/* ACTIVE OR COMPLETED WAR */}
              {(war.status === 'active' || war.status === 'completed') && war.rivalClan && (
                <>
                  {/* Clan Versus Scoreboard */}
                  <div className="rounded-2xl bg-neutral-800/85 border border-white/10 p-4">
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
                        <div className="text-[11px] text-neutral-400 tabular-nums">
                          {war.status === 'active' ? `Hücum qalıb: ${war.attacksLeft}/3` : 'Müharibə bitdi'}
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
                  </div>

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

                        {slot.attacked ? (
                          <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-800 text-emerald-300 text-xs font-semibold tabular-nums">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {slot.destructionPct}% dağıntı
                          </div>
                        ) : war.status === 'active' && war.attacksLeft > 0 ? (
                          <button
                            type="button"
                            onClick={() => onAttackSlot(slot)}
                            className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:brightness-110 text-white text-xs font-extrabold cursor-pointer"
                          >
                            <Swords className="w-3.5 h-3.5" />
                            Hücum et
                          </button>
                        ) : (
                          <div className="text-center py-2 text-xs text-neutral-500 font-medium">
                            Tamamlandı
                          </div>
                        )}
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
    </div>
  );
}
