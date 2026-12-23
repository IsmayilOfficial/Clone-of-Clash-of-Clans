import { useEffect, useRef, useState } from 'react';
import {
  Coins,
  Droplet,
  Loader2,
  Send,
  Shield,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  formatNumber,
  getClanCastleCapacity,
  getClanCastleHousingUsed,
  getClanCastleLevel,
  getClanCastleTreasuryCap,
  TROOP_DEFS,
  TROOP_ORDER,
} from '../../game/config';
import type { GameState } from '../../game/types';
import { TroopSprite } from '../sprites/TroopSprite';

interface ClanCastleModalProps {
  state: GameState;
  onRequestReinforcements: () => void;
  onDismissReinforcements: () => void;
  onCollectTreasury: () => void;
  onClose: () => void;
}

export function ClanCastleModal({
  state,
  onRequestReinforcements,
  onDismissReinforcements,
  onCollectTreasury,
  onClose,
}: ClanCastleModalProps) {
  const [requesting, setRequesting] = useState(false);
  const requestCbRef = useRef(onRequestReinforcements);
  requestCbRef.current = onRequestReinforcements;

  useEffect(() => {
    if (!requesting) return;
    const timer = window.setTimeout(() => {
      requestCbRef.current();
      setRequesting(false);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [requesting]);

  const ccLevel = getClanCastleLevel(state.buildings);
  const capacity = getClanCastleCapacity(state.buildings);
  const treasuryCap = getClanCastleTreasuryCap(state.buildings);
  const troops = state.clanCastleReinforcements.troops || {};
  const usedHousing = getClanCastleHousingUsed(troops);
  const totalUnits = TROOP_ORDER.reduce((sum, t) => sum + (troops[t] || 0), 0);

  const goldStored = Math.floor(state.clanCastleLoot.gold || 0);
  const elixirStored = Math.floor(state.clanCastleLoot.elixir || 0);
  const hasTreasury = goldStored > 0 || elixirStored > 0;

  const goldPct = treasuryCap > 0 ? Math.min(100, Math.round((goldStored / treasuryCap) * 100)) : 0;
  const elixirPct =
    treasuryCap > 0 ? Math.min(100, Math.round((elixirStored / treasuryCap) * 100)) : 0;
  const canRequest = ccLevel > 0 && !requesting && usedHousing < capacity;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] flex flex-col bg-neutral-900 border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-white">Klan Qəsri</h2>
              <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
                Sv. {ccLevel} · Dəstək: {usedHousing}/{capacity} yer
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-5">
          {/* War Loot Treasury */}
          <section className="rounded-2xl bg-neutral-800/75 border border-amber-400/25 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Müharibə Xəzinəsi
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Klan Müharibə Liqasından qazanılan bonus qənimət burada qorunur.
                </p>
              </div>
              <button
                type="button"
                disabled={!hasTreasury}
                onClick={onCollectTreasury}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
                  hasTreasury
                    ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950 cursor-pointer'
                    : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                }`}
              >
                Xəzinəni yığ
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
              <div className="rounded-xl bg-neutral-900/80 border border-white/10 p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="flex items-center gap-1.5 font-bold text-amber-300">
                    <Coins className="w-3.5 h-3.5" />
                    Qızıl
                  </span>
                  <span className="text-neutral-300">
                    {formatNumber(goldStored)} / {formatNumber(treasuryCap)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-neutral-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${goldPct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-neutral-900/80 border border-white/10 p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="flex items-center gap-1.5 font-bold text-fuchsia-300">
                    <Droplet className="w-3.5 h-3.5" />
                    Eliksir
                  </span>
                  <span className="text-neutral-300">
                    {formatNumber(elixirStored)} / {formatNumber(treasuryCap)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-neutral-800 overflow-hidden">
                  <div
                    className="h-full bg-fuchsia-400 transition-all duration-300"
                    style={{ width: `${elixirPct}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Alliance Reinforcements */}
          <section className="rounded-2xl bg-neutral-800/75 border border-white/10 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-300" />
                  Klan Dəstəyi
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
                  {totalUnits > 0
                    ? `${totalUnits} əsgər (${usedHousing}/${capacity} yer) hücuma və müdafiəyə hazırdır.`
                    : 'Hazırda qəsrdə dəstək əsgəri yoxdur.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {totalUnits > 0 && !requesting && (
                  <button
                    type="button"
                    onClick={onDismissReinforcements}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-neutral-300 hover:text-rose-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Boşalt
                  </button>
                )}

                <button
                  type="button"
                  disabled={!canRequest}
                  onClick={() => setRequesting(true)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
                    requesting
                      ? 'bg-sky-500/30 text-sky-200 border border-sky-400/40 cursor-wait'
                      : canRequest
                      ? 'bg-sky-500 hover:bg-sky-400 text-neutral-950 cursor-pointer'
                      : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                  }`}
                >
                  {requesting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Gözlənilir...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      {usedHousing >= capacity ? 'Qəsr doludur' : 'Dəstək istə'}
                    </>
                  )}
                </button>
              </div>
            </div>

            {totalUnits > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {TROOP_ORDER.filter((t) => (troops[t] || 0) > 0).map((type) => {
                  const def = TROOP_DEFS[type];
                  const count = troops[type] || 0;
                  return (
                    <div
                      key={type}
                      className="flex items-center gap-2.5 rounded-xl bg-neutral-900/80 border border-white/10 p-2.5"
                    >
                      <div className="w-10 h-10 shrink-0 rounded-lg bg-amber-500/10 border border-amber-400/20 p-0.5">
                        <TroopSprite type={type} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{def.name}</div>
                        <div className="text-[11px] font-extrabold text-amber-300 tabular-nums">
                          ×{count} · {count * def.housing} yer
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/15 bg-neutral-900/50 p-5 text-center text-xs text-neutral-400">
                İttifaq üzvlərindən gücləndirmə almaq üçün <strong className="text-white">Dəstək istə</strong> düyməsinə toxun.
              </div>
            )}
          </section>
        </div>

        {/* Footer tip */}
        <div className="px-5 py-3 bg-neutral-950/70 border-t border-white/10 flex items-center gap-2 text-xs text-neutral-300">
          <Shield className="w-4 h-4 text-amber-300 shrink-0" />
          <span>
            Hücum zamanı alt paneldəki qızılı <strong className="text-amber-200">Klan Qəsri</strong>{' '}
            düyməsini seçib bütün dəstək əsgərlərini birlikdə meydançaya buraxa bilərsən. Müdafiə
            sınağında isə onlar qəsri avtomatik qoruyur.
          </span>
        </div>
      </div>
    </div>
  );
}
