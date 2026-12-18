import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Droplet,
  Flag,
  RefreshCw,
  Star,
  Timer,
  Trophy,
} from 'lucide-react';
import {
  BUILDING_DEFS,
  ENEMY_BASE_TEMPLATES,
  formatNumber,
  getBuildingMaxHp,
  getDefenseDamage,
  GRID_COLS,
  GRID_ROWS,
  TROOP_DEFS,
  TROOP_ORDER,
} from '../../game/config';
import { sound } from '../../game/sound';
import type {
  ArmyCounts,
  EnemyBaseTemplate,
  ExplosionState,
  FloatingText,
  ProjectileState,
  RaidBuildingState,
  RaidSummary,
  RaidUnitState,
  TroopType,
} from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';
import { TroopSprite } from '../sprites/TroopSprite';

const RAID_BACKDROP_URL = '/src/assets/images/raid_meadow_backdrop_1797633741041.jpg';
const BATTLE_DURATION_SEC = 90;

interface RaidViewProps {
  availableArmy: ArmyCounts;
  onCompleteRaid: (summary: RaidSummary, remainingArmy: ArmyCounts) => void;
  onExitWithoutAttack: () => void;
}

function buildEnemyBuildings(template: EnemyBaseTemplate): RaidBuildingState[] {
  const totalCount = template.buildings.length;
  const goldPer = Math.round(template.rewardGold / Math.max(1, totalCount));
  const elixirPer = Math.round(template.rewardElixir / Math.max(1, totalCount));

  return template.buildings.map((b, idx) => {
    const def = BUILDING_DEFS[b.type];
    const maxHp = getBuildingMaxHp(b.type, b.level);
    return {
      id: `eb-${idx}-${b.type}`,
      type: b.type,
      level: b.level,
      x: b.x,
      y: b.y,
      width: def.width,
      height: def.height,
      hp: maxHp,
      maxHp,
      destroyed: false,
      lastFireAt: 0,
      lastHitAt: 0,
      goldShare: idx === 0 ? Math.round(goldPer * 1.6) : goldPer,
      elixirShare: idx === 0 ? Math.round(elixirPer * 1.6) : elixirPer,
      aimAngle: 0,
    };
  });
}

function getBuildingCenter(b: RaidBuildingState): { x: number; y: number } {
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

function isPerimeterCell(x: number, y: number): boolean {
  return x === 0 || y === 0 || x === GRID_COLS - 1 || y === GRID_ROWS - 1;
}

function calculateStars(buildings: RaidBuildingState[]): { stars: number; destructionPct: number } {
  const total = buildings.length;
  const destroyed = buildings.filter((b) => b.destroyed).length;
  const destructionPct = total > 0 ? Math.round((destroyed / total) * 100) : 0;
  const thDestroyed = buildings.some((b) => b.type === 'town_hall' && b.destroyed);

  if (destructionPct >= 100) return { stars: 3, destructionPct };
  if (thDestroyed && destructionPct >= 50) return { stars: 2, destructionPct };
  if (thDestroyed || destructionPct >= 50) return { stars: 1, destructionPct };
  return { stars: 0, destructionPct };
}

export function RaidView({ availableArmy, onCompleteRaid, onExitWithoutAttack }: RaidViewProps) {
  const [baseIndex, setBaseIndex] = useState(() => Math.floor(Math.random() * ENEMY_BASE_TEMPLATES.length));
  const [phase, setPhase] = useState<'scout' | 'battle' | 'result'>('scout');
  const [remainingArmy, setRemainingArmy] = useState<ArmyCounts>({ ...availableArmy });
  const [selectedTroop, setSelectedTroop] = useState<TroopType>(() => {
    if (availableArmy.giant > 0) return 'giant';
    if (availableArmy.barbarian > 0) return 'barbarian';
    return 'archer';
  });
  const [timeLeft, setTimeLeft] = useState(BATTLE_DURATION_SEC);
  const [summary, setSummary] = useState<RaidSummary | null>(null);
  const [shake, setShake] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  // Render snapshot mirrored from mutable sim refs
  const [, setTick] = useState(0);

  const template = ENEMY_BASE_TEMPLATES[baseIndex];
  const buildingsRef = useRef<RaidBuildingState[]>(buildEnemyBuildings(template));
  const unitsRef = useRef<RaidUnitState[]>([]);
  const projectilesRef = useRef<ProjectileState[]>([]);
  const explosionsRef = useRef<ExplosionState[]>([]);
  const floatsRef = useRef<FloatingText[]>([]);
  const goldEarnedRef = useRef(0);
  const elixirEarnedRef = useRef(0);
  const deployedCountRef = useRef(0);
  const simTimeRef = useRef(0);
  const finishedRef = useRef(false);
  const remainingArmyRef = useRef<ArmyCounts>({ ...availableArmy });
  const phaseRef = useRef<'scout' | 'battle' | 'result'>('scout');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    remainingArmyRef.current = remainingArmy;
  }, [remainingArmy]);

  const pushFloat = (gx: number, gy: number, text: string, color: string) => {
    floatsRef.current.push({
      id: `rf-${Math.random().toString(36).slice(2, 9)}`,
      x: (gx / GRID_COLS) * 100,
      y: (gy / GRID_ROWS) * 100,
      text,
      color,
      createdAt: performance.now(),
    });
    if (floatsRef.current.length > 26) {
      floatsRef.current = floatsRef.current.slice(-26);
    }
  };

  const pushExplosion = (gx: number, gy: number, size: number, color: string) => {
    explosionsRef.current.push({
      id: `ex-${Math.random().toString(36).slice(2, 9)}`,
      x: (gx / GRID_COLS) * 100,
      y: (gy / GRID_ROWS) * 100,
      size,
      color,
      createdAt: performance.now(),
    });
    if (explosionsRef.current.length > 16) {
      explosionsRef.current = explosionsRef.current.slice(-16);
    }
  };

  const triggerShake = () => {
    setShake(true);
    window.setTimeout(() => setShake(false), 220);
  };

  const finishBattle = (reasonVictoryOverride?: boolean) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const { stars, destructionPct } = calculateStars(buildingsRef.current);
    const victory = reasonVictoryOverride ?? stars >= 1;
    const survivingCount = unitsRef.current.filter((u) => u.alive).length;
    const trophiesDelta = victory
      ? Math.max(8, Math.round((template.rewardTrophies * (stars / 3))))
      : -Math.max(4, Math.round(template.rewardTrophies * 0.35));

    const goldEarned = Math.min(template.rewardGold, goldEarnedRef.current);
    const elixirEarned = Math.min(template.rewardElixir, elixirEarnedRef.current);

    if (victory) {
      sound.playVictory();
    } else {
      sound.playDefeat();
    }

    const res: RaidSummary = {
      stars,
      destructionPct,
      goldEarned,
      elixirEarned,
      trophiesDelta,
      victory,
      enemyName: template.name,
      deployedCount: deployedCountRef.current,
      survivingCount,
    };

    setSummary(res);
    setPhase('result');
    phaseRef.current = 'result';
  };

  const switchNextTarget = () => {
    sound.playTap();
    const nextIdx = (baseIndex + 1) % ENEMY_BASE_TEMPLATES.length;
    const nextTemplate = ENEMY_BASE_TEMPLATES[nextIdx];
    setBaseIndex(nextIdx);
    buildingsRef.current = buildEnemyBuildings(nextTemplate);
    unitsRef.current = [];
    projectilesRef.current = [];
    explosionsRef.current = [];
    floatsRef.current = [];
    goldEarnedRef.current = 0;
    elixirEarnedRef.current = 0;
    deployedCountRef.current = 0;
    simTimeRef.current = 0;
    finishedRef.current = false;
    setTimeLeft(BATTLE_DURATION_SEC);
    setSummary(null);
    setPhase('scout');
  };

  const handleDeployAt = (gridX: number, gridY: number) => {
    if (phaseRef.current === 'result') return;
    if (!isPerimeterCell(gridX, gridY)) {
      sound.playError();
      pushFloat(gridX + 0.5, gridY + 0.5, 'Kənara yerləşdir!', '#fbbf24');
      setTick((t) => t + 1);
      return;
    }

    const available = remainingArmyRef.current[selectedTroop];
    if (available <= 0) {
      sound.playError();
      return;
    }

    if (phaseRef.current === 'scout') {
      setPhase('battle');
      phaseRef.current = 'battle';
    }

    const def = TROOP_DEFS[selectedTroop];
    const jitterX = (Math.random() - 0.5) * 0.35;
    const jitterY = (Math.random() - 0.5) * 0.35;
    const unit: RaidUnitState = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: selectedTroop,
      x: Math.max(0.35, Math.min(GRID_COLS - 0.35, gridX + 0.5 + jitterX)),
      y: Math.max(0.35, Math.min(GRID_ROWS - 0.35, gridY + 0.5 + jitterY)),
      hp: def.hp,
      maxHp: def.hp,
      facing: gridX < GRID_COLS / 2 ? 1 : -1,
      targetId: null,
      lastAttackAt: 0,
      lastHitAt: 0,
      alive: true,
      isAttacking: false,
    };

    unitsRef.current.push(unit);
    deployedCountRef.current += 1;
    sound.playDeploy();
    pushExplosion(unit.x, unit.y, 38, def.color);

    const updatedArmy = {
      ...remainingArmyRef.current,
      [selectedTroop]: available - 1,
    };
    remainingArmyRef.current = updatedArmy;
    setRemainingArmy(updatedArmy);

    // Auto-select next troop type if current ran out
    if (updatedArmy[selectedTroop] === 0) {
      const next = TROOP_ORDER.find((t) => updatedArmy[t] > 0);
      if (next) setSelectedTroop(next);
    }

    setTick((t) => t + 1);
  };

  // Real-time combat simulation loop
  useEffect(() => {
    if (phase !== 'battle') return;

    let rafId = 0;
    let lastFrame = performance.now();

    const step = (now: number) => {
      if (finishedRef.current || phaseRef.current !== 'battle') return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;
      simTimeRef.current += dt;

      const t = simTimeRef.current;
      const buildings = buildingsRef.current;
      const units = unitsRef.current;

      // Update timer
      const nextTimeLeft = Math.max(0, BATTLE_DURATION_SEC - t);
      setTimeLeft(nextTimeLeft);

      // Update troops
      for (const u of units) {
        if (!u.alive) continue;
        const uDef = TROOP_DEFS[u.type];

        // Pick target if missing or destroyed
        let target = buildings.find((b) => b.id === u.targetId && !b.destroyed) ?? null;
        if (!target) {
          const intact = buildings.filter((b) => !b.destroyed);
          if (intact.length === 0) break;

          const preferred = uDef.prefersDefense
            ? intact.filter((b) => b.type === 'cannon' || b.type === 'archer_tower')
            : intact;
          const pool = preferred.length > 0 ? preferred : intact;

          let bestDist = Infinity;
          for (const b of pool) {
            const c = getBuildingCenter(b);
            const d = Math.hypot(c.x - u.x, c.y - u.y);
            if (d < bestDist) {
              bestDist = d;
              target = b;
            }
          }
          u.targetId = target?.id ?? null;
        }

        if (!target) continue;
        const tc = getBuildingCenter(target);
        const dx = tc.x - u.x;
        const dy = tc.y - u.y;
        const dist = Math.hypot(dx, dy);
        u.facing = dx >= 0 ? 1 : -1;

        const effectiveRange = uDef.range + Math.max(target.width, target.height) * 0.35;
        if (dist > effectiveRange) {
          u.isAttacking = false;
          const move = Math.min(dist - effectiveRange * 0.75, uDef.speed * dt);
          u.x += (dx / dist) * move;
          u.y += (dy / dist) * move;
        } else {
          u.isAttacking = true;
          if (t - u.lastAttackAt >= uDef.attackInterval) {
            u.lastAttackAt = t;
            target.hp -= uDef.damage;
            target.lastHitAt = now;

            if (u.type === 'archer') {
              sound.playArrow();
              projectilesRef.current.push({
                id: `p-${Math.random().toString(36).slice(2, 8)}`,
                kind: 'arrow',
                fromX: u.x,
                fromY: u.y,
                toX: tc.x,
                toY: tc.y,
                progress: 0,
                speed: 3.4,
                color: '#f472b6',
              });
            } else {
              sound.playSword();
            }

            pushFloat(tc.x, tc.y - 0.3, `-${uDef.damage}`, '#fef08a');

            if (target.hp <= 0 && !target.destroyed) {
              target.hp = 0;
              target.destroyed = true;
              goldEarnedRef.current += target.goldShare;
              elixirEarnedRef.current += target.elixirShare;
              sound.playExplosion();
              triggerShake();
              pushExplosion(tc.x, tc.y, target.width > 1 ? 115 : 75, '#f97316');
              pushFloat(tc.x, tc.y - 0.55, `+${target.goldShare}`, '#fbbf24');
            }
          }
        }
      }

      // Update enemy defenses
      for (const b of buildings) {
        if (b.destroyed) continue;
        if (b.type !== 'cannon' && b.type !== 'archer_tower') continue;

        const bDef = BUILDING_DEFS[b.type];
        const bc = getBuildingCenter(b);
        const range = bDef.range ?? 3.5;

        let nearest: RaidUnitState | null = null;
        let bestDist = Infinity;
        for (const u of units) {
          if (!u.alive) continue;
          const d = Math.hypot(u.x - bc.x, u.y - bc.y);
          if (d <= range && d < bestDist) {
            bestDist = d;
            nearest = u;
          }
        }

        if (!nearest) continue;
        b.aimAngle = (Math.atan2(nearest.y - bc.y, nearest.x - bc.x) * 180) / Math.PI;

        if (t - b.lastFireAt >= (bDef.fireInterval ?? 1)) {
          b.lastFireAt = t;
          const dmg = getDefenseDamage(b.type, b.level);
          nearest.hp -= dmg;
          nearest.lastHitAt = now;

          if (b.type === 'cannon') {
            sound.playCannon();
            triggerShake();
            projectilesRef.current.push({
              id: `pc-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'cannonball',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 2.9,
              color: '#0f172a',
            });
            pushExplosion(nearest.x, nearest.y, 44, '#fb923c');
          } else {
            sound.playArrow();
            projectilesRef.current.push({
              id: `pa-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'arrow',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 4.2,
              color: '#fde047',
            });
          }

          if (nearest.hp <= 0) {
            nearest.hp = 0;
            nearest.alive = false;
            pushExplosion(nearest.x, nearest.y, 34, '#e2e8f0');
          }
        }
      }

      // Advance projectiles
      projectilesRef.current = projectilesRef.current
        .map((p) => ({ ...p, progress: p.progress + p.speed * dt }))
        .filter((p) => p.progress < 1);

      // Prune old floats & explosions
      floatsRef.current = floatsRef.current.filter((f) => now - f.createdAt < 900);
      explosionsRef.current = explosionsRef.current.filter((e) => now - e.createdAt < 460);

      // Check end conditions
      const allDestroyed = buildings.every((b) => b.destroyed);
      const anyUnitAlive = units.some((u) => u.alive);
      const anyLeftToDeploy =
        remainingArmyRef.current.barbarian +
          remainingArmyRef.current.archer +
          remainingArmyRef.current.giant >
        0;

      setTick((prev) => prev + 1);

      if (allDestroyed) {
        finishBattle(true);
        return;
      }
      if (nextTimeLeft <= 0 || (!anyUnitAlive && !anyLeftToDeploy && deployedCountRef.current > 0)) {
        finishBattle();
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  const { stars, destructionPct } = calculateStars(buildingsRef.current);
  const totalRemainingTroops = remainingArmy.barbarian + remainingArmy.archer + remainingArmy.giant;
  const nowPerf = performance.now();

  return (
    <div className="relative h-full w-full overflow-hidden bg-stone-950 flex flex-col">
      {/* Autumn Highlands Backdrop */}
      {!backdropFailed ? (
        <img
          src={RAID_BACKDROP_URL}
          alt="Döyüş meydançası"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-amber-950 via-stone-900 to-emerald-950" />
      )}
      <div className="absolute inset-0 bg-black/20 pointer-events-none" />

      {/* Top Raid HUD */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 bg-neutral-950/80 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
                {template.name}
              </h2>
              <span className="text-[11px] font-semibold text-amber-300 whitespace-nowrap">
                TH {template.thLevel} · {template.difficultyLabel}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs tabular-nums text-neutral-300">
              <span className="flex items-center gap-1 text-amber-300 font-semibold">
                <Coins className="w-3.5 h-3.5" />
                {phase === 'scout' ? formatNumber(template.rewardGold) : `${formatNumber(goldEarnedRef.current)}/${formatNumber(template.rewardGold)}`}
              </span>
              <span className="flex items-center gap-1 text-fuchsia-300 font-semibold">
                <Droplet className="w-3.5 h-3.5" />
                {phase === 'scout' ? formatNumber(template.rewardElixir) : `${formatNumber(elixirEarnedRef.current)}/${formatNumber(template.rewardElixir)}`}
              </span>
              <span className="hidden sm:flex items-center gap-1 text-sky-300 font-semibold">
                <Trophy className="w-3.5 h-3.5" />
                +{template.rewardTrophies}
              </span>
            </div>
          </div>
        </div>

        {/* Center/Right Stars & Timer */}
        <div className="flex items-center gap-3 sm:gap-5 tabular-nums">
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-4 h-4 sm:w-5 sm:h-5 ${
                  stars >= n ? 'fill-amber-400 text-amber-300' : 'text-neutral-600'
                }`}
              />
            ))}
            <span className="ml-1 text-xs sm:text-sm font-bold text-white">{destructionPct}%</span>
          </div>

          <div className="flex items-center gap-1 text-xs sm:text-sm font-bold text-white">
            <Timer className={`w-4 h-4 ${timeLeft <= 15 && phase === 'battle' ? 'text-rose-400' : 'text-neutral-300'}`} />
            <span>{Math.ceil(timeLeft)}s</span>
          </div>

          {phase === 'scout' ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={switchNextTarget}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Növbəti rəqib
              </button>
              <button
                type="button"
                onClick={onExitWithoutAttack}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Geri
              </button>
            </div>
          ) : phase === 'battle' ? (
            <button
              type="button"
              onClick={() => finishBattle()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              Bitir
            </button>
          ) : null}
        </div>
      </div>

      {/* Battlefield Arena */}
      <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
        <div
          className={`relative w-full max-w-[980px] aspect-[3/2] max-h-full rounded-2xl overflow-hidden ${
            shake ? 'animate-screen-shake' : ''
          }`}
        >
          {/* Deployment Grid */}
          <div
            className="absolute inset-0 grid"
            style={{
              gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: GRID_ROWS * GRID_COLS }).map((_, idx) => {
              const x = idx % GRID_COLS;
              const y = Math.floor(idx / GRID_COLS);
              const perimeter = isPerimeterCell(x, y);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleDeployAt(x, y)}
                  aria-label={`Hücum xanəsi ${x + 1}, ${y + 1}`}
                  className={`relative transition-colors ${
                    perimeter && phase !== 'result' && totalRemainingTroops > 0
                      ? 'border border-dashed border-amber-300/35 hover:bg-amber-300/25 cursor-crosshair'
                      : 'border border-white/[0.04] cursor-default'
                  }`}
                />
              );
            })}
          </div>

          {/* Enemy Buildings */}
          {buildingsRef.current.map((b) => {
            const recentlyHit = nowPerf - b.lastHitAt < 140;
            const hpPct = Math.max(0, (b.hp / b.maxHp) * 100);
            return (
              <div
                key={b.id}
                className={`absolute pointer-events-none flex items-center justify-center ${
                  recentlyHit ? 'animate-hit-flash' : ''
                }`}
                style={{
                  left: `${(b.x / GRID_COLS) * 100}%`,
                  top: `${(b.y / GRID_ROWS) * 100}%`,
                  width: `${(b.width / GRID_COLS) * 100}%`,
                  height: `${(b.height / GRID_ROWS) * 100}%`,
                }}
              >
                <div className="w-[95%] h-[95%]">
                  <BuildingSprite
                    type={b.type}
                    level={b.level}
                    destroyed={b.destroyed}
                    aimAngle={b.aimAngle}
                  />
                </div>
                {!b.destroyed && b.hp < b.maxHp && (
                  <div className="absolute top-0 inset-x-1.5 h-1.5 rounded-full bg-neutral-950/85 border border-white/20 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-75 ${
                        hpPct > 50 ? 'bg-emerald-400' : hpPct > 25 ? 'bg-amber-400' : 'bg-rose-500'
                      }`}
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {/* Live Troops */}
          {unitsRef.current.map((u) => {
            if (!u.alive) return null;
            const recentlyHit = nowPerf - u.lastHitAt < 140;
            const hpPct = Math.max(0, (u.hp / u.maxHp) * 100);
            const sizeClass = u.type === 'giant' ? 'w-11 h-11 sm:w-13 sm:h-13' : 'w-8 h-8 sm:w-9 sm:h-9';
            return (
              <div
                key={u.id}
                className={`absolute pointer-events-none z-20 -translate-x-1/2 -translate-y-1/2 ${
                  recentlyHit ? 'animate-hit-flash' : ''
                }`}
                style={{
                  left: `${(u.x / GRID_COLS) * 100}%`,
                  top: `${(u.y / GRID_ROWS) * 100}%`,
                }}
              >
                <div className={`${sizeClass} ${u.isAttacking ? 'scale-110' : 'animate-bob-unit'} transition-transform`}>
                  <TroopSprite type={u.type} facing={u.facing} />
                </div>
                {u.hp < u.maxHp && (
                  <div className="mx-auto mt-0.5 w-7 h-1 rounded-full bg-neutral-950/85 overflow-hidden">
                    <div className="h-full bg-sky-400" style={{ width: `${hpPct}%` }} />
                  </div>
                )}
              </div>
            );
          })}

          {/* Projectiles */}
          {projectilesRef.current.map((p) => {
            const cx = p.fromX + (p.toX - p.fromX) * p.progress;
            const cy = p.fromY + (p.toY - p.fromY) * p.progress - Math.sin(p.progress * Math.PI) * 0.45;
            return (
              <div
                key={p.id}
                className="absolute pointer-events-none z-30 -translate-x-1/2 -translate-y-1/2 rounded-full shadow"
                style={{
                  left: `${(cx / GRID_COLS) * 100}%`,
                  top: `${(cy / GRID_ROWS) * 100}%`,
                  width: p.kind === 'cannonball' ? 11 : 6,
                  height: p.kind === 'cannonball' ? 11 : 6,
                  backgroundColor: p.color,
                  border: p.kind === 'cannonball' ? '2px solid #f59e0b' : '1px solid #fff',
                }}
              />
            );
          })}

          {/* Explosions */}
          {explosionsRef.current.map((ex) => (
            <div
              key={ex.id}
              className="absolute pointer-events-none z-30 rounded-full border-4 animate-explosion-ring"
              style={{
                left: `${ex.x}%`,
                top: `${ex.y}%`,
                width: ex.size,
                height: ex.size,
                borderColor: ex.color,
              }}
            />
          ))}

          {/* Floating Combat Numbers */}
          {floatsRef.current.map((ft) => (
            <div
              key={ft.id}
              className="absolute pointer-events-none z-40 font-display text-xs sm:text-sm font-extrabold drop-shadow-md animate-rise-fade tabular-nums whitespace-nowrap"
              style={{ left: `${ft.x}%`, top: `${ft.y}%`, color: ft.color }}
            >
              {ft.text}
            </div>
          ))}

          {/* Scout instruction overlay */}
          {phase === 'scout' && totalRemainingTroops > 0 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none px-4 py-1.5 rounded-full bg-neutral-950/85 border border-amber-300/40 text-xs font-semibold text-amber-200 whitespace-nowrap shadow-lg">
              Hücumu başlamaq üçün sarı kənar xanələrə toxun
            </div>
          )}

          {totalRemainingTroops === 0 && phase === 'scout' && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
              <div className="max-w-sm rounded-2xl bg-neutral-900 border border-white/15 p-6 text-center shadow-2xl">
                <h3 className="font-display text-lg font-bold text-white mb-2">Hazır əsgərin yoxdur</h3>
                <p className="text-sm text-neutral-300 mb-5">
                  Hücuma başlamaq üçün əvvəlcə kənddəki Barakdan Barbar, Oxçu və ya Nəhəng hazırla.
                </p>
                <button
                  type="button"
                  onClick={onExitWithoutAttack}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-sm font-bold cursor-pointer"
                >
                  Kəndə qayıt
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Troop Deploy Selector */}
      <div className="relative z-20 flex items-center justify-center gap-2.5 sm:gap-4 px-3 py-2.5 bg-neutral-950/85 backdrop-blur-md border-t border-white/10">
        {TROOP_ORDER.map((type) => {
          const def = TROOP_DEFS[type];
          const count = remainingArmy[type];
          const active = selectedTroop === type && count > 0;
          return (
            <button
              key={type}
              type="button"
              disabled={count <= 0 || phase === 'result'}
              onClick={() => {
                sound.playTap();
                setSelectedTroop(type);
              }}
              className={`relative flex items-center gap-2.5 px-3 sm:px-4 py-2 rounded-xl border transition-all tabular-nums ${
                active
                  ? 'bg-amber-500/20 border-amber-400 scale-[1.04] cursor-pointer'
                  : count > 0
                  ? 'bg-neutral-800/80 border-white/15 hover:bg-neutral-700 cursor-pointer'
                  : 'bg-neutral-900/60 border-white/5 opacity-45 cursor-not-allowed'
              }`}
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0">
                <TroopSprite type={type} />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-white leading-tight">{def.name}</div>
                <div className={`text-xs font-extrabold leading-tight ${count > 0 ? 'text-amber-300' : 'text-neutral-500'}`}>
                  ×{count}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Result Summary Modal */}
      {phase === 'result' && summary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-neutral-900 border border-white/15 p-6 text-center shadow-2xl animate-pop-in">
            <div className="flex items-center justify-center gap-2 mb-3">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-10 h-10 transition-transform ${
                    summary.stars >= n ? 'fill-amber-400 text-amber-300 scale-110' : 'text-neutral-700'
                  }`}
                />
              ))}
            </div>

            <h2 className="font-display text-2xl font-extrabold text-white">
              {summary.victory ? 'Qələbə!' : 'Məğlubiyyət'}
            </h2>
            <p className="text-sm text-neutral-300 mt-1 tabular-nums">
              {summary.enemyName} · {summary.destructionPct}% dağıntı
            </p>

            <div className="grid grid-cols-3 gap-3 my-6 py-4 border-y border-white/10 tabular-nums">
              <div>
                <div className="text-xs text-neutral-400 mb-1">Qızıl</div>
                <div className="font-display text-lg font-bold text-amber-300">
                  +{formatNumber(summary.goldEarned)}
                </div>
              </div>
              <div>
                <div className="text-xs text-neutral-400 mb-1">Eliksir</div>
                <div className="font-display text-lg font-bold text-fuchsia-300">
                  +{formatNumber(summary.elixirEarned)}
                </div>
              </div>
              <div>
                <div className="text-xs text-neutral-400 mb-1">Kubok</div>
                <div className={`font-display text-lg font-bold ${summary.trophiesDelta >= 0 ? 'text-sky-300' : 'text-rose-400'}`}>
                  {summary.trophiesDelta >= 0 ? '+' : ''}{summary.trophiesDelta}
                </div>
              </div>
            </div>

            <p className="text-xs text-neutral-400 mb-5 tabular-nums">
              Göndərilən: {summary.deployedCount} əsgər · Sağ qalan: {summary.survivingCount} əsgər
            </p>

            <button
              type="button"
              onClick={() => onCompleteRaid(summary, remainingArmy)}
              className="w-full px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-sm transition-colors cursor-pointer"
            >
              Kəndə qayıt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
