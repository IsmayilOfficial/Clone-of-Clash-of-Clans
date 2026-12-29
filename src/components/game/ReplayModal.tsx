import { useEffect, useMemo, useState } from 'react';
import { Camera, Check, FastForward, Pause, Play, RotateCcw, Star, X } from 'lucide-react';
import { GRID_COLS, GRID_ROWS, SIEGE_DEFS, SPELL_DEFS, formatNumber } from '../../game/config';
import { sound } from '../../game/sound';
import type { BattlePhotoCard, BattleReplay } from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';
import { TroopSprite } from '../sprites/TroopSprite';

export function createPhotoCardFromReplay(replay: BattleReplay): BattlePhotoCard {
  const destroyedIds = new Set<string>();
  for (const ev of replay.events) {
    if ((ev.kind === 'destroy' || ev.kind === 'trap') && ev.buildingId) {
      destroyedIds.add(ev.buildingId);
    }
  }
  return {
    id: `photo-${replay.id}-${Date.now()}`,
    replayId: replay.id,
    title: replay.title,
    mode: replay.mode,
    stars: replay.stars,
    destructionPct: replay.destructionPct,
    goldEarned: replay.goldEarned,
    elixirEarned: replay.elixirEarned,
    trophiesDelta: replay.trophiesDelta,
    victory: replay.victory,
    siegeUsed: replay.siegeUsed,
    createdAt: replay.createdAt,
    favorite: false,
    buildings: replay.buildings.map((b) => ({
      type: b.type,
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height,
      destroyed: destroyedIds.has(b.id),
    })),
    replaySnapshot: replay,
  };
}

interface ReplayModalProps {
  replay: BattleReplay;
  isNight: boolean;
  onClose: () => void;
  onSaveBattlePhoto?: (card: BattlePhotoCard) => void;
  isSavedToGallery?: boolean;
}

const RAID_BACKDROP_URL = '/src/assets/images/raid_meadow_backdrop_1797633741041.jpg';

export function ReplayModal({
  replay,
  isNight,
  onClose,
  onSaveBattlePhoto,
  isSavedToGallery = false,
}: ReplayModalProps) {
  const duration = Math.max(2, replay.durationSec || 10);
  const [timeSec, setTimeSec] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 2 | 4>(2);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setTimeSec((prev) => {
        const next = prev + 0.08 * speed;
        if (next >= duration) {
          setPlaying(false);
          return duration;
        }
        return next;
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [playing, speed, duration]);

  const frame = useMemo(() => {
    const destroyedIds = new Set<string>();
    const triggeredTrapIds = new Set<string>();
    const units: Array<{
      id: string;
      type: NonNullable<(typeof replay.events)[number]['unitType']>;
      skinId?: (typeof replay.events)[number]['skinId'];
      isSuper?: boolean;
      x: number;
      y: number;
      isEnemy?: boolean;
      age: number;
    }> = [];
    const activeSpells: Array<{
      id: string;
      type: NonNullable<(typeof replay.events)[number]['spellType']>;
      x: number;
      y: number;
    }> = [];
    const flashes: Array<{
      id: string;
      x: number;
      y: number;
      color: string;
      label?: string;
    }> = [];

    const buildingCenters: Record<string, { x: number; y: number }> = {};
    for (const b of replay.buildings) {
      buildingCenters[b.id] = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    }

    for (let i = 0; i < replay.events.length; i += 1) {
      const ev = replay.events[i];
      if (ev.t > timeSec) continue;
      const age = timeSec - ev.t;

      if (ev.kind === 'destroy' && ev.buildingId) {
        destroyedIds.add(ev.buildingId);
        if (age < 1.3) {
          flashes.push({ id: `f-${i}`, x: ev.x, y: ev.y, color: '#f97316' });
        }
      } else if (ev.kind === 'trap' && ev.buildingId) {
        triggeredTrapIds.add(ev.buildingId);
        if (age < 1.8) {
          flashes.push({
            id: `tr-${i}`,
            x: ev.x,
            y: ev.y,
            color:
              ev.trapType === 'spring_trap' || ev.trapType === 'hidden_tesla'
                ? '#38bdf8'
                : '#ef4444',
            label: ev.label,
          });
        }
      } else if (ev.kind === 'spell' && ev.spellType) {
        const spDur = Math.max(1.5, SPELL_DEFS[ev.spellType].duration || 1.2);
        if (age <= spDur) {
          activeSpells.push({ id: `sp-${i}`, type: ev.spellType, x: ev.x, y: ev.y });
        }
      } else if (ev.kind === 'ability') {
        if (age < 1.5) {
          flashes.push({ id: `ab-${i}`, x: ev.x, y: ev.y, color: '#fbbf24', label: ev.label });
        }
      } else if (ev.kind === 'deploy' && ev.unitType) {
        // Animate unit smoothly toward nearest surviving building over time
        let tx = GRID_COLS / 2;
        let ty = GRID_ROWS / 2;
        let bestDist = Infinity;
        for (const b of replay.buildings) {
          if (
            destroyedIds.has(b.id) ||
            b.type === 'bomb' ||
            b.type === 'spring_trap' ||
            b.type === 'hidden_tesla' ||
            b.type === 'seeking_air_mine' ||
            b.type === 'fireball_trap'
          ) {
            continue;
          }
          const cx = b.x + b.width / 2;
          const cy = b.y + b.height / 2;
          const d = Math.hypot(cx - ev.x, cy - ev.y);
          if (d < bestDist) {
            bestDist = d;
            tx = cx;
            ty = cy;
          }
        }
        const progress = Math.min(1, age * 0.14);
        units.push({
          id: `u-${i}`,
          type: ev.unitType,
          skinId: ev.skinId,
          isSuper: ev.isSuper,
          x: ev.x + (tx - ev.x) * progress,
          y: ev.y + (ty - ev.y) * progress,
          isEnemy: ev.isEnemy,
          age,
        });
      }
    }

    return { destroyedIds, triggeredTrapIds, units, activeSpells, flashes };
  }, [replay, timeSec]);

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-neutral-950 border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-neutral-900">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                Təkrar
              </span>
              <h3 className="font-display text-sm sm:text-base font-bold text-white truncate">
                {replay.title}
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs text-neutral-300 mt-0.5 tabular-nums">
              <span className="flex items-center gap-0.5">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-3.5 h-3.5 ${
                      replay.stars >= n ? 'text-amber-400 fill-amber-400' : 'text-neutral-700'
                    }`}
                  />
                ))}
              </span>
              <span>{replay.destructionPct}% dağıntı</span>
              {replay.mode === 'capital' ? (
                <span className="text-amber-300">+{formatNumber(replay.goldEarned)} paytaxt qızılı</span>
              ) : (
                <>
                  <span className="text-amber-300">+{formatNumber(replay.goldEarned)} qızıl</span>
                  <span className="text-fuchsia-300">+{formatNumber(replay.elixirEarned)} eliksir</span>
                </>
              )}
              {replay.siegeUsed && (
                <span className="hidden sm:inline text-amber-200">
                  · {SIEGE_DEFS[replay.siegeUsed].name}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onSaveBattlePhoto && (
              <button
                type="button"
                disabled={isSavedToGallery || justSaved}
                onClick={() => {
                  if (isSavedToGallery || justSaved) return;
                  sound.playUpgradeComplete();
                  setJustSaved(true);
                  onSaveBattlePhoto(createPhotoCardFromReplay(replay));
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  isSavedToGallery || justSaved
                    ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 cursor-default'
                    : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-100 cursor-pointer'
                }`}
              >
                {isSavedToGallery || justSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Qalereyadadır</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Qalereyaya saxla</span>
                  </>
                )}
              </button>
            )}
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

        {/* Battlefield Grid */}
        <div className="relative flex-1 min-h-0 p-3 flex items-center justify-center bg-neutral-950">
          <div
            className="relative w-full max-w-[780px] aspect-[12/8] rounded-xl overflow-hidden border border-white/15 shadow-inner"
            style={{
              backgroundImage: `url(${RAID_BACKDROP_URL})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div
              className={`absolute inset-0 pointer-events-none ${
                isNight ? 'bg-indigo-950/45' : 'bg-emerald-950/10'
              }`}
            />

            {/* Buildings */}
            {replay.buildings.map((b) => {
              const isTrap =
                b.type === 'bomb' ||
                b.type === 'spring_trap' ||
                b.type === 'hidden_tesla' ||
                b.type === 'seeking_air_mine' ||
                b.type === 'fireball_trap';
              const isDestroyed = frame.destroyedIds.has(b.id);
              const isTriggered = frame.triggeredTrapIds.has(b.id);
              if (isTrap && !isTriggered) return null;

              return (
                <div
                  key={b.id}
                  className={`absolute transition-opacity duration-200 ${
                    isTrap && isTriggered ? 'opacity-50' : ''
                  }`}
                  style={{
                    left: `${(b.x / GRID_COLS) * 100}%`,
                    top: `${(b.y / GRID_ROWS) * 100}%`,
                    width: `${(b.width / GRID_COLS) * 100}%`,
                    height: `${(b.height / GRID_ROWS) * 100}%`,
                  }}
                >
                  <BuildingSprite type={b.type} level={b.level} destroyed={isDestroyed || isTriggered} />
                </div>
              );
            })}

            {/* Active Spell Rings */}
            {frame.activeSpells.map((sp) => {
              const def = SPELL_DEFS[sp.type];
              return (
                <div
                  key={sp.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 pointer-events-none animate-spell-pulse"
                  style={{
                    left: `${(sp.x / GRID_COLS) * 100}%`,
                    top: `${(sp.y / GRID_ROWS) * 100}%`,
                    width: `${((def.radius * 2) / GRID_COLS) * 100}%`,
                    height: `${((def.radius * 2) / GRID_ROWS) * 100}%`,
                    borderColor: def.color,
                    backgroundColor: `${def.color}30`,
                  }}
                />
              );
            })}

            {/* Deployed Units */}
            {frame.units.slice(-38).map((u) => (
              <div
                key={u.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-100"
                style={{
                  left: `${(u.x / GRID_COLS) * 100}%`,
                  top: `${(u.y / GRID_ROWS) * 100}%`,
                  width:
                    u.type === 'king' || u.type === 'queen' || u.type === 'warden' || u.type === 'champion'
                      ? '6.4%'
                      : '4.4%',
                  aspectRatio: '1 / 1',
                }}
              >
                <TroopSprite type={u.type} skinId={u.skinId} isSuper={u.isSuper} isEnemy={u.isEnemy} />
              </div>
            ))}

            {/* Explosion / Trap Flashes */}
            {frame.flashes.map((fl) => (
              <div
                key={fl.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
                style={{
                  left: `${(fl.x / GRID_COLS) * 100}%`,
                  top: `${(fl.y / GRID_ROWS) * 100}%`,
                }}
              >
                <div
                  className="w-10 h-10 rounded-full opacity-75 animate-ping"
                  style={{ backgroundColor: fl.color }}
                />
                {fl.label && (
                  <span className="mt-1 px-1.5 py-0.5 rounded bg-neutral-950/90 text-[10px] font-bold text-white whitespace-nowrap">
                    {fl.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Playback Controls */}
        <div className="px-4 py-3 border-t border-white/10 bg-neutral-900 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (timeSec >= duration) {
                setTimeSec(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            {playing ? 'Dayandır' : timeSec >= duration ? 'Yenidən' : 'Oynat'}
          </button>

          <button
            type="button"
            onClick={() => {
              setTimeSec(0);
              setPlaying(true);
            }}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-200 cursor-pointer"
            aria-label="Başa qayıt"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-[140px] flex items-center gap-2">
            <span className="text-xs text-neutral-400 tabular-nums w-10">
              {timeSec.toFixed(1)}s
            </span>
            <input
              type="range"
              min={0}
              max={duration}
              step={0.1}
              value={timeSec}
              onChange={(e) => setTimeSec(Number(e.target.value))}
              className="flex-1 accent-amber-400 cursor-pointer"
              aria-label="Təkrar vaxtı"
            />
            <span className="text-xs text-neutral-400 tabular-nums w-10 text-right">
              {duration.toFixed(1)}s
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
            className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold tabular-nums cursor-pointer"
          >
            <FastForward className="w-3.5 h-3.5 text-amber-300" />
            {speed}×
          </button>
        </div>
      </div>
    </div>
  );
}
