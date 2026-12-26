import { useState } from 'react';
import {
  ArrowUpCircle,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  Droplet,
  Flame,
  Gem,
  Hammer,
  Medal,
  Play,
  RefreshCw,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  CAPITAL_FORGE_RECIPES,
  CAPITAL_FREE_FORGE_AMOUNT,
  CAPITAL_FREE_FORGE_COOLDOWN_MS,
  CLAN_CAPITAL_DISTRICT_DEFS,
  CLAN_CAPITAL_DISTRICT_ORDER,
  createInitialClanCapitalState,
  getCapitalRaidLoadout,
  MAX_CAPITAL_DISTRICT_LEVEL,
  RAID_MEDAL_SHOP_ITEMS,
  type CapitalForgeRecipe,
  type RaidMedalShopItem,
} from '../../game/clanCapital';
import { formatDuration, formatNumber, MAX_MAGIC_ITEM_STACK, SPELL_DEFS, TROOP_DEFS } from '../../game/config';
import type { BattleReplay, ClanCapitalDistrictId, GameState } from '../../game/types';
import { ReplayModal } from './ReplayModal';

interface ClanCapitalModalProps {
  state: GameState;
  nowMs: number;
  isNight: boolean;
  onAttackDistrict: (districtId: ClanCapitalDistrictId) => void;
  onContributeDistrict: (districtId: ClanCapitalDistrictId) => void;
  onStartNewWeekend: () => void;
  onClaimFreeForge: () => void;
  onStartForge: (recipe: CapitalForgeRecipe) => void;
  onCollectForgeSlot: (slotId: string) => void;
  onFinishForgeWithGems: (slotId: string) => void;
  onBuyMedalItem: (item: RaidMedalShopItem) => void;
  onClose: () => void;
}

export function ClanCapitalModal({
  state,
  nowMs,
  isNight,
  onAttackDistrict,
  onContributeDistrict,
  onStartNewWeekend,
  onClaimFreeForge,
  onStartForge,
  onCollectForgeSlot,
  onFinishForgeWithGems,
  onBuyMedalItem,
  onClose,
}: ClanCapitalModalProps) {
  const [tab, setTab] = useState<'districts' | 'forge' | 'shop'>('districts');
  const [previewReplay, setPreviewReplay] = useState<BattleReplay | null>(null);

  const capital = state.clanCapital ?? createInitialClanCapitalState();
  const loadout = getCapitalRaidLoadout(capital.districts);
  const totalCapitalTroops = Object.values(loadout.army).reduce((sum, n) => sum + n, 0);
  const totalCapitalSpells = Object.values(loadout.spells).reduce((sum, n) => sum + n, 0);

  const allCompleted = CLAN_CAPITAL_DISTRICT_ORDER.every((id) => capital.districts[id]?.completed);
  const canStartNewWeekend = allCompleted || capital.attacksLeft <= 0;

  const freeForgeRemainingMs = capital.lastFreeForgeAt
    ? Math.max(0, capital.lastFreeForgeAt + CAPITAL_FREE_FORGE_COOLDOWN_MS - nowMs)
    : 0;
  const freeForgeReady = freeForgeRemainingMs <= 0;

  const completedForgeCount = capital.forgeSlots.filter((s) => s.endsAt <= nowMs).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-xs p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-neutral-900 border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-gradient-to-r from-sky-950/70 via-neutral-900 to-amber-950/50">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-sky-300 shrink-0" />
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-white truncate">
                Klan Paytaxtı · Həftə #{capital.weekendNumber}
              </h2>
            </div>
            <p className="text-xs text-neutral-300 mt-0.5">
              Paytaxt Qızılı döy, rayonları yüksəlt və həftəsonu hücumlarından Medal qazan.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 tabular-nums">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs font-extrabold text-amber-200">
              <Coins className="w-3.5 h-3.5 text-amber-300" />
              {formatNumber(capital.capitalGold)} P.Qızıl
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-400/35 text-xs font-extrabold text-sky-200">
              <Medal className="w-3.5 h-3.5 text-sky-300" />
              {formatNumber(capital.raidMedals)} Medal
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

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-5 py-2.5 border-b border-white/10 bg-neutral-950/60 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('districts')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'districts'
                ? 'bg-sky-400 text-neutral-950'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            Rayonlar və Hücum ({capital.attacksLeft})
          </button>

          <button
            type="button"
            onClick={() => setTab('forge')}
            className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'forge'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Dəmirçixana
            {(freeForgeReady || completedForgeCount > 0) && (
              <span className="ml-0.5 min-w-4 h-4 px-1 rounded-full bg-emerald-400 text-neutral-950 text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                {(freeForgeReady ? 1 : 0) + completedForgeCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('shop')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'shop'
                ? 'bg-emerald-400 text-neutral-950'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Medal Dükanı
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-4 sm:p-5 space-y-4">
          {tab === 'districts' && (
            <>
              {/* Weekend Summary Strip */}
              <div className="rounded-2xl bg-neutral-800/75 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Shield className="w-4 h-4 text-sky-300" />
                    Həftəsonu Paytaxt Hücumu #{capital.weekendNumber}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300 tabular-nums">
                    <span>
                      Qalan hücum: <strong className="text-amber-300">{capital.attacksLeft}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Qazanılan Paytaxt Qızılı:{' '}
                      <strong className="text-amber-300">+{formatNumber(capital.capitalGoldEarnedThisWeekend)}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Medal: <strong className="text-sky-300">+{capital.medalsEarnedThisWeekend}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900/80 border border-white/10 text-xs text-neutral-200 tabular-nums">
                    <Users className="w-3.5 h-3.5 text-fuchsia-300" />
                    Paytaxt Ordusu: {totalCapitalTroops} əsgər · {totalCapitalSpells} sehr
                  </div>
                  {canStartNewWeekend && (
                    <button
                      type="button"
                      onClick={onStartNewWeekend}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-extrabold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Yeni Həftəsonu
                    </button>
                  )}
                </div>
              </div>

              {/* Districts Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {CLAN_CAPITAL_DISTRICT_ORDER.map((id) => {
                  const def = CLAN_CAPITAL_DISTRICT_DEFS[id];
                  const dist = capital.districts[id];
                  const replay = capital.districtReplays[id];
                  const upgradePct =
                    dist.level >= MAX_CAPITAL_DISTRICT_LEVEL
                      ? 100
                      : Math.min(100, Math.round((dist.upgradeProgressGold / Math.max(1, dist.upgradeCostGold)) * 100));
                  const canAttack = capital.attacksLeft > 0 && !dist.completed;
                  const canContribute = dist.level < MAX_CAPITAL_DISTRICT_LEVEL && capital.capitalGold > 0;

                  return (
                    <div
                      key={id}
                      className="rounded-2xl bg-neutral-800/75 border border-white/10 p-4 flex flex-col justify-between gap-3.5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-semibold text-neutral-400">
                              Səviyyə {dist.level}/{MAX_CAPITAL_DISTRICT_LEVEL}
                            </div>
                            <h3 className="font-display text-base font-bold text-white mt-0.5">
                              {def.name}
                            </h3>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`w-4 h-4 ${
                                  dist.starsEarned >= n
                                    ? 'fill-amber-400 text-amber-300'
                                    : 'text-neutral-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">{def.subtitle}</p>
                        <p className="text-[11px] text-sky-300/90 mt-1 leading-snug">{def.bonusLabel}</p>

                        {/* Raid Destruction Progress */}
                        <div className="mt-3 pt-3 border-t border-white/10">
                          <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                            <span className="text-neutral-400">Həftəsonu dağıntısı</span>
                            <span className={`font-bold ${dist.completed ? 'text-emerald-300' : 'text-amber-300'}`}>
                              {dist.destructionPct}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-neutral-950 overflow-hidden">
                            <div
                              className="h-full transition-all duration-300 rounded-full"
                              style={{
                                width: `${dist.destructionPct}%`,
                                backgroundColor: dist.completed ? '#34d399' : def.accentColor,
                              }}
                            />
                          </div>
                        </div>

                        {/* District Upgrade Progress */}
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                            <span className="text-neutral-400">Rayon inkişafı</span>
                            <span className="font-semibold text-neutral-200">
                              {dist.level >= MAX_CAPITAL_DISTRICT_LEVEL
                                ? 'Maksimum'
                                : `${formatNumber(dist.upgradeProgressGold)}/${formatNumber(dist.upgradeCostGold)}`}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-neutral-950 overflow-hidden">
                            <div
                              className="h-full bg-sky-400 rounded-full transition-all duration-300"
                              style={{ width: `${upgradePct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="flex items-center gap-2">
                          {dist.completed ? (
                            <div className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Rayon təmizləndi
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAttack}
                              onClick={() => onAttackDistrict(id)}
                              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold transition-colors ${
                                canAttack
                                  ? 'bg-gradient-to-r from-rose-600 to-amber-500 hover:brightness-110 text-white cursor-pointer'
                                  : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                              }`}
                            >
                              <Swords className="w-3.5 h-3.5" />
                              {dist.destructionPct > 0 ? 'Hücuma davam et' : 'Hücuma keç'}
                            </button>
                          )}

                          {replay && (
                            <button
                              type="button"
                              onClick={() => setPreviewReplay(replay)}
                              className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-xs font-bold cursor-pointer"
                              title="Son hücum təkrarını izlə"
                            >
                              <Play className="w-3.5 h-3.5" />
                              Təkrar
                            </button>
                          )}
                        </div>

                        {dist.level < MAX_CAPITAL_DISTRICT_LEVEL && (
                          <button
                            type="button"
                            disabled={!canContribute}
                            onClick={() => onContributeDistrict(id)}
                            className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors tabular-nums ${
                              canContribute
                                ? 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/40 text-amber-200 cursor-pointer'
                                : 'bg-neutral-900/50 border-white/5 text-neutral-500 cursor-not-allowed'
                            }`}
                          >
                            <ArrowUpCircle className="w-3.5 h-3.5" />
                            Paytaxt Qızılı yatır (+150)
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Capital Assault Loadout Preview */}
              <div className="rounded-2xl bg-neutral-950/60 border border-white/10 p-3.5">
                <div className="text-xs font-bold text-white mb-2">
                  Avtomatik Paytaxt Hücum Ordusu (Rayon səviyyələri ilə güclənir)
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] text-neutral-300 tabular-nums">
                  {Object.entries(loadout.army)
                    .filter(([, count]) => count > 0)
                    .map(([type, count]) => (
                      <span key={type} className="px-2 py-1 rounded-lg bg-white/5 border border-white/10">
                        {TROOP_DEFS[type as keyof typeof TROOP_DEFS].name} ×{count}
                      </span>
                    ))}
                  {Object.entries(loadout.spells)
                    .filter(([, count]) => count > 0)
                    .map(([type, count]) => (
                      <span key={type} className="px-2 py-1 rounded-lg bg-sky-500/10 border border-sky-400/25 text-sky-200">
                        {SPELL_DEFS[type as keyof typeof SPELL_DEFS].name} ×{count}
                      </span>
                    ))}
                </div>
              </div>
            </>
          )}

          {tab === 'forge' && (
            <div className="space-y-4">
              {/* Free Capital Gold Batch */}
              <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-neutral-800/80 to-sky-500/10 border border-amber-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    Dəmirçixana Gündəlik Payı
                  </div>
                  <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
                    Hər dəqiqə pulsuz +{CAPITAL_FREE_FORGE_AMOUNT} Paytaxt Qızılı topla.
                  </p>
                </div>

                {freeForgeReady ? (
                  <button
                    type="button"
                    onClick={onClaimFreeForge}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer tabular-nums"
                  >
                    <Coins className="w-4 h-4" />
                    +{CAPITAL_FREE_FORGE_AMOUNT} Topla
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 border border-white/10 text-xs font-bold text-neutral-300 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-amber-300" />
                    {formatDuration(freeForgeRemainingMs / 1000)}
                  </div>
                )}
              </div>

              {/* Active Forge Slots */}
              <div className="rounded-2xl bg-neutral-800/75 border border-white/10 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-sm font-bold text-white">
                    Aktiv Dəmirçixana Ocaqları ({capital.forgeSlots.length}/2)
                  </h3>
                  <span className="text-xs text-neutral-400">Canlı taymer Android kilid ekranında da görünür</span>
                </div>

                {capital.forgeSlots.length === 0 ? (
                  <div className="py-5 text-center text-xs text-neutral-400">
                    Hazırda aktiv istehsal yoxdur. Aşağıdan resursları Paytaxt Qızılına çevir.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {capital.forgeSlots.map((slot) => {
                      const remSec = Math.max(0, Math.ceil((slot.endsAt - nowMs) / 1000));
                      const totalSec = Math.max(1, Math.round((slot.endsAt - slot.startedAt) / 1000));
                      const pct = Math.min(100, Math.max(4, Math.round(((totalSec - remSec) / totalSec) * 100)));
                      const ready = remSec <= 0;
                      const gemCost = Math.max(2, Math.ceil(remSec / 8));
                      return (
                        <div
                          key={slot.id}
                          className="rounded-xl bg-neutral-900/85 border border-white/10 p-3 space-y-2.5"
                        >
                          <div className="flex items-center justify-between text-xs tabular-nums">
                            <span className="font-bold text-amber-300">
                              +{formatNumber(slot.capitalGoldReward)} Paytaxt Qızılı
                            </span>
                            <span className={ready ? 'text-emerald-300 font-bold' : 'text-neutral-300'}>
                              {ready ? 'Hazırdır!' : formatDuration(remSec)}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-neutral-950 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                ready ? 'bg-emerald-400' : 'bg-amber-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            {ready ? (
                              <button
                                type="button"
                                onClick={() => onCollectForgeSlot(slot.id)}
                                className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-extrabold cursor-pointer"
                              >
                                Topla
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onFinishForgeWithGems(slot.id)}
                                className="w-full flex items-center justify-center gap-1 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer tabular-nums"
                              >
                                <Gem className="w-3.5 h-3.5" />
                                Bitir ({gemCost})
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Forge Recipes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {CAPITAL_FORGE_RECIPES.map((recipe) => {
                  const hasRes =
                    recipe.id === 'gold'
                      ? state.gold >= recipe.costAmount
                      : recipe.id === 'elixir'
                      ? state.elixir >= recipe.costAmount
                      : state.darkElixir >= recipe.costAmount;
                  const slotFree = capital.forgeSlots.length < 2;
                  const canCraft = hasRes && slotFree;

                  return (
                    <div
                      key={recipe.id}
                      className="rounded-2xl bg-neutral-800/75 border border-white/10 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-white">{recipe.label}</span>
                          {recipe.id === 'gold' ? (
                            <Coins className="w-4 h-4 text-amber-300" />
                          ) : recipe.id === 'elixir' ? (
                            <Droplet className="w-4 h-4 text-fuchsia-300" />
                          ) : (
                            <Zap className="w-4 h-4 text-purple-300" />
                          )}
                        </div>
                        <div className="text-xs text-neutral-300 mt-1 tabular-nums">
                          Xərc: {recipe.costLabel} · Müddət: {recipe.durationSec}s
                        </div>
                        <div className="text-sm font-extrabold text-amber-300 mt-2 tabular-nums">
                          +{formatNumber(recipe.capitalGoldReward)} Paytaxt Qızılı
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canCraft}
                        onClick={() => onStartForge(recipe)}
                        className={`w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold transition-colors ${
                          canCraft
                            ? 'bg-amber-500 hover:bg-amber-400 text-neutral-950 cursor-pointer'
                            : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                        }`}
                      >
                        <Hammer className="w-3.5 h-3.5" />
                        {!slotFree ? 'Ocaq doludur' : !hasRes ? 'Resurs çatmır' : 'İstehsala başla'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'shop' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {RAID_MEDAL_SHOP_ITEMS.map((item) => {
                const isMagicFull =
                  item.rewardKind === 'magic_item' &&
                  item.magicItem &&
                  (state.magicItems[item.magicItem] || 0) >= MAX_MAGIC_ITEM_STACK;
                const canBuy = capital.raidMedals >= item.costMedals && !isMagicFull;

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-neutral-800/75 border border-white/10 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-white">{item.name}</h3>
                        <Medal className="w-4 h-4 shrink-0" style={{ color: item.accentColor }} />
                      </div>
                      <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">{item.desc}</p>
                    </div>

                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => onBuyMedalItem(item)}
                      className={`w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold tabular-nums transition-colors ${
                        canBuy
                          ? 'bg-sky-500 hover:bg-sky-400 text-neutral-950 cursor-pointer'
                          : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                      }`}
                    >
                      <Medal className="w-3.5 h-3.5" />
                      {isMagicFull ? 'Anbar doludur' : `${item.costMedals} Medal`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {previewReplay && (
        <ReplayModal
          replay={previewReplay}
          isNight={isNight}
          onClose={() => setPreviewReplay(null)}
        />
      )}
    </div>
  );
}
