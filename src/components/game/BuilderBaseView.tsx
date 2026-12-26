import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpCircle,
  Coins,
  Droplet,
  FastForward,
  Flag,
  Hammer,
  Shield,
  Sparkles,
  Star,
  Swords,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  addSeasonPassPoints,
  BUILDING_DEFS,
  createInitialBuilderBaseState,
  formatDuration,
  formatNumber,
  GRID_COLS,
  GRID_ROWS,
} from '../../game/config';
import { sound } from '../../game/sound';
import type { BuilderBaseState, BuildingType, GameState } from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';
import { TroopSprite } from '../sprites/TroopSprite';

interface BuilderBaseViewProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  onNotify: (msg: string) => void;
  onPushNotification?: (
    title: string,
    body: string,
    action?: 'village' | 'quests' | 'army' | 'builder_base'
  ) => void;
  onExit: () => void;
}

type SquadType = 'barbarian' | 'archer' | 'giant' | 'battle_machine';

interface BBBuilding {
  id: string;
  type: BuildingType;
  level: number;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  destroyed: boolean;
  aimAngle: number;
  lastFireAt: number;
  lastHitAt: number;
}

interface BBUnit {
  id: string;
  type: SquadType;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  range: number;
  attackInterval: number;
  prefersDefense?: boolean;
  facing: number;
  lastAttackAt: number;
  lastHitAt: number;
  alive: boolean;
  abilityUntil: number;
}

interface BBProjectile {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  speed: number;
  color: string;
  size: number;
}

interface BBExplosion {
  id: string;
  x: number;
  y: number;
  size: number;
  color: string;
  createdAt: number;
}

interface BBFloat {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
}

const BB_MAX_LEVEL = 5;
const BB_BATTLE_DURATION = 120;

const STAGE_1_LAYOUT: Array<{ type: BuildingType; x: number; y: number; hp: number; w?: number; h?: number }> = [
  { type: 'builder_hall', x: 5, y: 3, hp: 1150, w: 2, h: 2 },
  { type: 'double_cannon', x: 3, y: 2, hp: 520 },
  { type: 'double_cannon', x: 8, y: 5, hp: 520 },
  { type: 'crusher', x: 4, y: 5, hp: 680 },
  { type: 'gem_mine', x: 8, y: 2, hp: 380 },
  { type: 'clock_tower', x: 2, y: 4, hp: 420 },
];

const STAGE_2_LAYOUT: Array<{ type: BuildingType; x: number; y: number; hp: number; w?: number; h?: number }> = [
  { type: 'battle_hut', x: 5, y: 3, hp: 980, w: 2, h: 2 },
  { type: 'multi_mortar', x: 3, y: 3, hp: 690 },
  { type: 'crusher', x: 8, y: 3, hp: 740 },
  { type: 'double_cannon', x: 5, y: 1, hp: 560 },
  { type: 'double_cannon', x: 6, y: 6, hp: 560 },
  { type: 'clock_tower', x: 2, y: 5, hp: 440 },
];

function buildStageBuildings(stage: 1 | 2, bhLevel: number): BBBuilding[] {
  const layout = stage === 1 ? STAGE_1_LAYOUT : STAGE_2_LAYOUT;
  const scale = 1 + (bhLevel - 1) * 0.14;
  return layout.map((item, idx) => {
    const maxHp = Math.round(item.hp * scale);
    return {
      id: `s${stage}-${idx}-${item.type}`,
      type: item.type,
      level: Math.min(BB_MAX_LEVEL, bhLevel),
      x: item.x,
      y: item.y,
      width: item.w ?? 1,
      height: item.h ?? 1,
      hp: maxHp,
      maxHp,
      destroyed: false,
      aimAngle: 0,
      lastFireAt: 0,
      lastHitAt: 0,
    };
  });
}

function getBuildingCenter(b: BBBuilding) {
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

function isPerimeter(gx: number, gy: number) {
  return gx <= 1 || gx >= GRID_COLS - 2 || gy <= 0 || gy >= GRID_ROWS - 1;
}

function getUpgradeCost(type: BuildingType, level: number) {
  const base = type === 'builder_hall' ? 1400 : type === 'multi_mortar' || type === 'crusher' ? 1100 : 750;
  return Math.round(base * Math.pow(1.45, level - 1) / 50) * 50;
}

const SQUAD_META: Record<SquadType, { label: string; color: string; maxCount: number }> = {
  battle_machine: { label: 'Döyüş Maşını', color: '#38bdf8', maxCount: 1 },
  barbarian: { label: 'Barbar', color: '#facc15', maxCount: 6 },
  archer: { label: 'Oxatan', color: '#f472b6', maxCount: 5 },
  giant: { label: 'Nəhəng', color: '#fb923c', maxCount: 2 },
};

export function BuilderBaseView({
  state,
  setState,
  onNotify,
  onPushNotification,
  onExit,
}: BuilderBaseViewProps) {
  const [nowMs, setNowMs] = useState(Date.now());
  const [battleOpen, setBattleOpen] = useState(false);
  const [battleStage, setBattleStage] = useState<1 | 2>(1);
  const [battlePhase, setBattlePhase] = useState<'scout' | 'battle' | 'transition' | 'result'>('scout');
  const [selectedSquad, setSelectedSquad] = useState<SquadType>('battle_machine');
  const [remainingSquad, setRemainingSquad] = useState<Record<SquadType, number>>({
    battle_machine: 1,
    barbarian: 6,
    archer: 5,
    giant: 2,
  });
  const [speedMult, setSpeedMult] = useState<1 | 2>(1);
  const [timeLeft, setTimeLeft] = useState(BB_BATTLE_DURATION);
  const [stage1Pct, setStage1Pct] = useState(0);
  const [stage2Pct, setStage2Pct] = useState(0);
  const [stage1BHDown, setStage1BHDown] = useState(false);
  const [stage2HutDown, setStage2HutDown] = useState(false);
  const [resultData, setResultData] = useState<{
    stars: number;
    totalPct: number;
    gold: number;
    elixir: number;
    trophyDelta: number;
    victory: boolean;
  } | null>(null);
  const [hammerCooldown, setHammerCooldown] = useState(0);
  const [shake, setShake] = useState(false);
  const [, setRenderTick] = useState(0);

  const buildingsRef = useRef<BBBuilding[]>([]);
  const unitsRef = useRef<BBUnit[]>([]);
  const projectilesRef = useRef<BBProjectile[]>([]);
  const explosionsRef = useRef<BBExplosion[]>([]);
  const floatsRef = useRef<BBFloat[]>([]);
  const simTimeRef = useRef(0);
  const stageRef = useRef<1 | 2>(1);
  const phaseRef = useRef<'scout' | 'battle' | 'transition' | 'result'>('scout');
  const hammerReadyAtRef = useRef(0);
  const stage1DoneRef = useRef({ pct: 0, bhDown: false });
  const speedMultRef = useRef<1 | 2>(1);
  const squadRef = useRef<Record<SquadType, number>>({
    battle_machine: 1,
    barbarian: 6,
    archer: 5,
    giant: 2,
  });

  const bb: BuilderBaseState = state.builderBase ?? createInitialBuilderBaseState();

  useEffect(() => {
    speedMultRef.current = speedMult;
  }, [speedMult]);

  // Passive clock & Night Village collector ticks (Clock Tower 10× boost!)
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      setState((prev) => {
        const curBB = prev.builderBase ?? createInitialBuilderBaseState();
        const boost = curBB.clockTowerBoostEndsAt && curBB.clockTowerBoostEndsAt > now ? 10 : 1;
        let changed = false;
        const nextBuildings = curBB.buildings.map((b) => {
          if (b.type === 'gem_mine') {
            const cap = 8 + b.level * 4;
            if (b.storedResource < cap) {
              changed = true;
              return { ...b, storedResource: Math.min(cap, b.storedResource + 0.04 * b.level * boost) };
            }
          } else if (b.type === 'gold_mine' || b.type === 'elixir_collector') {
            const cap = 600 + b.level * 300;
            if (b.storedResource < cap) {
              changed = true;
              return { ...b, storedResource: Math.min(cap, b.storedResource + 3.2 * b.level * boost) };
            }
          }
          return b;
        });
        if (!changed) return prev;
        return {
          ...prev,
          builderBase: {
            ...curBB,
            buildings: nextBuildings,
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [setState]);

  const pushFloat = (gx: number, gy: number, text: string, color: string) => {
    floatsRef.current.push({
      id: `f-${Math.random().toString(36).slice(2, 8)}`,
      x: (gx / GRID_COLS) * 100,
      y: (gy / GRID_ROWS) * 100,
      text,
      color,
      createdAt: performance.now(),
    });
    if (floatsRef.current.length > 22) floatsRef.current = floatsRef.current.slice(-22);
  };

  const pushExplosion = (gx: number, gy: number, size: number, color: string) => {
    explosionsRef.current.push({
      id: `e-${Math.random().toString(36).slice(2, 8)}`,
      x: (gx / GRID_COLS) * 100,
      y: (gy / GRID_ROWS) * 100,
      size,
      color,
      createdAt: performance.now(),
    });
    if (explosionsRef.current.length > 18) explosionsRef.current = explosionsRef.current.slice(-18);
  };

  const triggerShake = () => {
    setShake(true);
    window.setTimeout(() => setShake(false), 180);
  };

  const computeStageStats = (list: BBBuilding[]) => {
    if (list.length === 0) return { pct: 0, coreDown: false };
    const destroyed = list.filter((b) => b.destroyed).length;
    const pct = Math.round((destroyed / list.length) * 100);
    const core = list.find((b) => b.type === 'builder_hall' || b.type === 'battle_hut');
    return { pct, coreDown: Boolean(core?.destroyed) };
  };

  const finishVersusBattle = (s1Pct: number, s1BH: boolean, s2Pct: number, s2Hut: boolean) => {
    if (phaseRef.current === 'result') return;
    phaseRef.current = 'result';
    setBattlePhase('result');

    let stars = 0;
    if (s1BH) stars += 1;
    if (s1Pct >= 50) stars += 1;
    if (s1Pct >= 100) stars += 1;
    if (s2Hut) stars += 1;
    if (s2Pct >= 50) stars += 1;
    if (s2Pct >= 100) stars += 1;

    const totalPct = Math.round((s1Pct + s2Pct) / 2);
    const victory = stars >= 2;
    const gold = victory ? 1400 + stars * 350 : 600 + stars * 180;
    const elixir = victory ? 1400 + stars * 350 : 600 + stars * 180;
    const trophyDelta = victory ? 12 + stars * 5 : -12;

    if (victory) sound.playVictory();
    else sound.playDefeat();

    setResultData({ stars, totalPct, gold, elixir, trophyDelta, victory });

    setState((prev) => {
      const curBB = prev.builderBase ?? createInitialBuilderBaseState();
      return {
        ...prev,
        seasonPass: addSeasonPassPoints(prev.seasonPass, 20 + stars * 10, 'builder_base'),
        builderBase: {
          ...curBB,
          builderGold: curBB.builderGold + gold,
          builderElixir: curBB.builderElixir + elixir,
          trophiesBB: Math.max(0, curBB.trophiesBB + trophyDelta),
        },
      };
    });

    onPushNotification?.(
      victory ? 'Versus Qələbəsi!' : 'Versus Döyüşü Bitdi',
      `${stars}★ · ${totalPct}% dağıntı · +${formatNumber(gold)} Gecə Qızılı`,
      'builder_base'
    );
  };

  const advanceToStage2 = () => {
    if (stageRef.current === 2 || phaseRef.current === 'result') return;
    const s1 = computeStageStats(buildingsRef.current);
    stage1DoneRef.current = { pct: s1.pct, bhDown: s1.coreDown };
    setStage1Pct(s1.pct);
    setStage1BHDown(s1.coreDown);

    sound.playWardenAbility();
    stageRef.current = 2;
    setBattleStage(2);
    phaseRef.current = 'transition';
    setBattlePhase('transition');

    const survivors = unitsRef.current
      .filter((u) => u.alive)
      .map((u, idx) => ({
        ...u,
        x: 1.0 + (idx % 2) * 0.4,
        y: Math.max(1.2, Math.min(GRID_ROWS - 1.2, 2 + (idx * 0.7) % 4.5)),
        hp: Math.min(u.maxHp, Math.round(u.hp + u.maxHp * 0.35)),
        lastAttackAt: simTimeRef.current,
      }));

    // Stage 2 reinforcement squad
    const bonusBarb: BBUnit[] = [0, 1].map((i) => ({
      id: `reinf-${Date.now()}-${i}`,
      type: 'barbarian',
      x: 0.9,
      y: 3 + i * 1.6,
      hp: 165,
      maxHp: 165,
      damage: 42,
      speed: 1.9,
      range: 0.75,
      attackInterval: 0.75,
      facing: 1,
      lastAttackAt: simTimeRef.current,
      lastHitAt: 0,
      alive: true,
      abilityUntil: 0,
    }));

    unitsRef.current = [...survivors, ...bonusBarb];
    buildingsRef.current = buildStageBuildings(2, bb.builderHallLevel);
    projectilesRef.current = [];
    explosionsRef.current = [];
    floatsRef.current = [];
    pushFloat(GRID_COLS / 2, 1.5, 'Mərhələ 2! +2 Barbar dəstəyi', '#a5b4fc');

    window.setTimeout(() => {
      if (phaseRef.current === 'transition') {
        phaseRef.current = 'battle';
        setBattlePhase('battle');
      }
    }, 850);
  };

  // Real-time Stage 1 & Stage 2 combat loop
  useEffect(() => {
    if (!battleOpen || battlePhase === 'result') return;
    let lastMs = performance.now();
    const id = window.setInterval(() => {
      if (phaseRef.current !== 'battle') {
        lastMs = performance.now();
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastMs) / 1000) * speedMultRef.current;
      lastMs = now;
      simTimeRef.current += dt;
      const t = simTimeRef.current;

      const remTime = Math.max(0, BB_BATTLE_DURATION - t);
      setTimeLeft(remTime);
      setHammerCooldown(Math.max(0, hammerReadyAtRef.current - t));

      const buildings = buildingsRef.current;
      const units = unitsRef.current;

      // Units path and attack
      for (const u of units) {
        if (!u.alive) continue;
        const intact = buildings.filter((b) => !b.destroyed);
        if (intact.length === 0) break;

        let pool = intact;
        if (u.prefersDefense) {
          const defs = intact.filter(
            (b) => b.type === 'double_cannon' || b.type === 'multi_mortar' || b.type === 'crusher'
          );
          if (defs.length > 0) pool = defs;
        }

        let target = pool[0];
        let bestDist = Infinity;
        for (const b of pool) {
          const c = getBuildingCenter(b);
          const d = Math.hypot(c.x - u.x, c.y - u.y);
          if (d < bestDist) {
            bestDist = d;
            target = b;
          }
        }

        const tc = getBuildingCenter(target);
        const dx = tc.x - u.x;
        const dy = tc.y - u.y;
        const dist = Math.hypot(dx, dy);
        u.facing = dx >= 0 ? 1 : -1;
        const reach = u.range + (target.width > 1 ? 0.55 : 0.25);

        if (dist > reach) {
          const step = Math.min(dist - reach * 0.75, u.speed * dt);
          u.x += (dx / Math.max(0.01, dist)) * step;
          u.y += (dy / Math.max(0.01, dist)) * step;
        } else if (t - u.lastAttackAt >= u.attackInterval) {
          u.lastAttackAt = t;
          const boosted = u.abilityUntil > t ? 1.85 : 1;
          const dmg = Math.round(u.damage * boosted);
          target.hp -= dmg;
          target.lastHitAt = now;
          if (u.type === 'archer') {
            projectilesRef.current.push({
              id: `pa-${Math.random().toString(36).slice(2, 7)}`,
              fromX: u.x,
              fromY: u.y,
              toX: tc.x,
              toY: tc.y,
              progress: 0,
              speed: 4.5,
              color: '#f472b6',
              size: 5,
            });
          } else if (u.type === 'battle_machine' && u.abilityUntil > t) {
            pushExplosion(tc.x, tc.y, 68, '#38bdf8');
          }
          if (target.hp <= 0 && !target.destroyed) {
            target.hp = 0;
            target.destroyed = true;
            sound.playExplosion();
            triggerShake();
            pushExplosion(tc.x, tc.y, target.width > 1 ? 110 : 76, '#f97316');
            pushFloat(tc.x, tc.y - 0.3, 'Dağıdıldı!', '#fbbf24');
          }
        }
      }

      // Defenses fire back: Double Cannon (2 shots), Crusher (ground slam), Multi Mortar (4-shot burst)
      for (const b of buildings) {
        if (b.destroyed) continue;
        if (b.type !== 'double_cannon' && b.type !== 'crusher' && b.type !== 'multi_mortar') continue;
        const bc = getBuildingCenter(b);
        const range = b.type === 'multi_mortar' ? 6.2 : b.type === 'crusher' ? 1.9 : 3.9;
        const interval = b.type === 'multi_mortar' ? 2.6 : b.type === 'crusher' ? 2.0 : 1.05;

        let nearest: BBUnit | null = null;
        let minDist = range;
        for (const u of units) {
          if (!u.alive) continue;
          const d = Math.hypot(u.x - bc.x, u.y - bc.y);
          if (d <= minDist) {
            minDist = d;
            nearest = u;
          }
        }
        if (!nearest) continue;
        b.aimAngle = (Math.atan2(nearest.y - bc.y, nearest.x - bc.x) * 180) / Math.PI;

        if (t - b.lastFireAt >= interval) {
          b.lastFireAt = t;
          const baseDmg = (b.type === 'crusher' ? 115 : b.type === 'multi_mortar' ? 42 : 34) + (b.level - 1) * 10;

          if (b.type === 'double_cannon') {
            sound.playCannon();
            for (const offset of [-0.14, 0.14]) {
              projectilesRef.current.push({
                id: `pdc-${Math.random().toString(36).slice(2, 7)}`,
                fromX: bc.x + offset,
                fromY: bc.y,
                toX: nearest.x,
                toY: nearest.y,
                progress: 0,
                speed: 3.8,
                color: '#fbbf24',
                size: 6,
              });
            }
            nearest.hp -= baseDmg * 2;
            nearest.lastHitAt = now;
            if (nearest.hp <= 0) nearest.alive = false;
          } else if (b.type === 'crusher') {
            sound.playMortar();
            triggerShake();
            pushExplosion(bc.x, bc.y, 108, '#94a3b8');
            pushFloat(bc.x, bc.y - 0.35, 'EZİCİ!', '#cbd5e1');
            for (const u of units) {
              if (!u.alive) continue;
              if (Math.hypot(u.x - bc.x, u.y - bc.y) <= 2.1) {
                u.hp -= baseDmg;
                u.lastHitAt = now;
                if (u.hp <= 0) u.alive = false;
              }
            }
          } else if (b.type === 'multi_mortar') {
            sound.playMortar();
            triggerShake();
            for (let s = 0; s < 4; s++) {
              const ox = (Math.random() - 0.5) * 1.1;
              const oy = (Math.random() - 0.5) * 1.1;
              projectilesRef.current.push({
                id: `pmm-${Math.random().toString(36).slice(2, 7)}`,
                fromX: bc.x,
                fromY: bc.y,
                toX: nearest.x + ox,
                toY: nearest.y + oy,
                progress: 0,
                speed: 1.8 + s * 0.2,
                color: '#f97316',
                size: 8,
              });
            }
            pushExplosion(nearest.x, nearest.y, 96, '#f97316');
            for (const u of units) {
              if (!u.alive) continue;
              if (Math.hypot(u.x - nearest.x, u.y - nearest.y) <= 1.5) {
                u.hp -= baseDmg * 2;
                u.lastHitAt = now;
                if (u.hp <= 0) u.alive = false;
              }
            }
          }
        }
      }

      // Advance projectiles & prune explosions/floats
      projectilesRef.current = projectilesRef.current
        .map((p) => ({ ...p, progress: p.progress + p.speed * dt }))
        .filter((p) => p.progress < 1);
      explosionsRef.current = explosionsRef.current.filter((e) => now - e.createdAt < 460);
      floatsRef.current = floatsRef.current.filter((f) => now - f.createdAt < 1100);

      const stats = computeStageStats(buildings);
      if (stageRef.current === 1) {
        setStage1Pct(stats.pct);
        setStage1BHDown(stats.coreDown);
      } else {
        setStage2Pct(stats.pct);
        setStage2HutDown(stats.coreDown);
      }

      const anyAlive = units.some((u) => u.alive);
      const anyLeft = Object.values(squadRef.current).some((v) => v > 0);

      if (stats.pct >= 100) {
        if (stageRef.current === 1) {
          advanceToStage2();
        } else {
          finishVersusBattle(stage1DoneRef.current.pct, stage1DoneRef.current.bhDown, 100, true);
        }
      } else if (remTime <= 0 || (!anyAlive && !anyLeft)) {
        if (stageRef.current === 1) {
          finishVersusBattle(stats.pct, stats.coreDown, 0, false);
        } else {
          finishVersusBattle(stage1DoneRef.current.pct, stage1DoneRef.current.bhDown, stats.pct, stats.coreDown);
        }
      }

      setRenderTick((v) => v + 1);
    }, 55);
    return () => window.clearInterval(id);
  }, [battleOpen, battlePhase, bb.builderHallLevel]);

  const handleHarvestCollector = (id: string) => {
    sound.playGem();
    setState((prev) => {
      const curBB = prev.builderBase;
      if (!curBB) return prev;
      const target = curBB.buildings.find((b) => b.id === id);
      if (!target || target.storedResource < 1) return prev;
      const amount = Math.floor(target.storedResource);
      const isGemMine = target.type === 'gem_mine';
      const isElixir = target.type === 'elixir_collector';
      return {
        ...prev,
        gems: isGemMine ? prev.gems + amount : prev.gems,
        builderBase: {
          ...curBB,
          builderGold: !isGemMine && !isElixir ? curBB.builderGold + amount : curBB.builderGold,
          builderElixir: !isGemMine && isElixir ? curBB.builderElixir + amount : curBB.builderElixir,
          buildings: curBB.buildings.map((b) => (b.id === id ? { ...b, storedResource: 0 } : b)),
        },
      };
    });
    onNotify(id.includes('gm') ? 'Daş mədənindən sehrli daşlar yığıldı!' : 'Gecə kəndi resursları yığıldı!');
  };

  const handleUpgradeBBBuilding = (id: string) => {
    const target = bb.buildings.find((b) => b.id === id);
    if (!target || target.level >= BB_MAX_LEVEL) return;
    const cost = getUpgradeCost(target.type, target.level);
    const useElixir = target.type === 'gem_mine' || target.type === 'clock_tower' || target.type === 'battle_hut';
    const balance = useElixir ? bb.builderElixir : bb.builderGold;
    if (balance < cost) {
      sound.playError();
      onNotify(useElixir ? 'Gecə Eliksiri çatmır.' : 'Gecə Qızılı çatmır.');
      return;
    }
    sound.playUpgradeComplete();
    setState((prev) => {
      const curBB = prev.builderBase ?? createInitialBuilderBaseState();
      const nextLv = target.level + 1;
      return {
        ...prev,
        seasonPass: addSeasonPassPoints(prev.seasonPass, 15, 'builder_base'),
        builderBase: {
          ...curBB,
          builderHallLevel: target.type === 'builder_hall' ? nextLv : curBB.builderHallLevel,
          builderGold: useElixir ? curBB.builderGold : curBB.builderGold - cost,
          builderElixir: useElixir ? curBB.builderElixir - cost : curBB.builderElixir,
          buildings: curBB.buildings.map((b) => (b.id === id ? { ...b, level: nextLv } : b)),
        },
      };
    });
    onNotify(`${BUILDING_DEFS[target.type]?.name ?? target.type} Sv.${target.level + 1}-ə yüksəldi!`);
  };

  const handleUpgradeBattleMachine = () => {
    if (bb.battleMachineLevel >= BB_MAX_LEVEL) return;
    const cost = 1200 + bb.battleMachineLevel * 650;
    if (bb.builderElixir < cost) {
      sound.playError();
      onNotify('Döyüş Maşını üçün Gecə Eliksiri çatmır.');
      return;
    }
    sound.playHammerSlam();
    setState((prev) => {
      const curBB = prev.builderBase ?? createInitialBuilderBaseState();
      return {
        ...prev,
        builderBase: {
          ...curBB,
          builderElixir: curBB.builderElixir - cost,
          battleMachineLevel: curBB.battleMachineLevel + 1,
        },
      };
    });
    onNotify(`Döyüş Maşını Sv.${bb.battleMachineLevel + 1} oldu!`);
  };

  const handleActivateClockTower = () => {
    const endsAt = Date.now() + 600 * 1000;
    sound.playUpgradeComplete();
    setState((prev) => ({
      ...prev,
      builderBase: prev.builderBase
        ? { ...prev.builderBase, clockTowerBoostEndsAt: endsAt }
        : prev.builderBase,
    }));
    onNotify('Saat Qülləsi işə düşdü! 10× sürətləndirmə aktivdir.');
  };

  const handleStartVersusBattle = () => {
    sound.playOpenApp();
    const initialSquad: Record<SquadType, number> = {
      battle_machine: 1,
      barbarian: 6,
      archer: 5,
      giant: 2,
    };
    buildingsRef.current = buildStageBuildings(1, bb.builderHallLevel);
    unitsRef.current = [];
    projectilesRef.current = [];
    explosionsRef.current = [];
    floatsRef.current = [];
    simTimeRef.current = 0;
    hammerReadyAtRef.current = 0;
    stageRef.current = 1;
    phaseRef.current = 'scout';
    stage1DoneRef.current = { pct: 0, bhDown: false };
    squadRef.current = initialSquad;

    setBattleStage(1);
    setBattlePhase('scout');
    setSelectedSquad('battle_machine');
    setRemainingSquad(initialSquad);
    setTimeLeft(BB_BATTLE_DURATION);
    setStage1Pct(0);
    setStage2Pct(0);
    setStage1BHDown(false);
    setStage2HutDown(false);
    setHammerCooldown(0);
    setResultData(null);
    setSpeedMult(1);
    setBattleOpen(true);
  };

  const handleDeployCell = (gx: number, gy: number) => {
    if (battlePhase === 'result' || battlePhase === 'transition') return;
    const count = squadRef.current[selectedSquad];
    if (count <= 0) {
      sound.playError();
      pushFloat(gx + 0.5, gy + 0.5, 'Bu dəstə bitib!', '#fca5a5');
      return;
    }
    if (!isPerimeter(gx, gy)) {
      sound.playError();
      pushFloat(gx + 0.5, gy + 0.5, 'İşıqlı kənara yerləşdir!', '#fbbf24');
      return;
    }
    if (phaseRef.current === 'scout') {
      phaseRef.current = 'battle';
      setBattlePhase('battle');
    }

    const bmLv = bb.battleMachineLevel;
    const x = gx + 0.5;
    const y = gy + 0.5;

    let unit: BBUnit;
    if (selectedSquad === 'battle_machine') {
      sound.playHammerSlam();
      unit = {
        id: `bm-${Date.now()}`,
        type: 'battle_machine',
        x,
        y,
        hp: 820 + (bmLv - 1) * 180,
        maxHp: 820 + (bmLv - 1) * 180,
        damage: 95 + (bmLv - 1) * 24,
        speed: 1.55,
        range: 0.9,
        attackInterval: 1.0,
        facing: x < GRID_COLS / 2 ? 1 : -1,
        lastAttackAt: simTimeRef.current - 0.5,
        lastHitAt: 0,
        alive: true,
        abilityUntil: 0,
      };
    } else if (selectedSquad === 'giant') {
      sound.playDeploy();
      unit = {
        id: `bg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'giant',
        x,
        y,
        hp: 560 + bb.builderHallLevel * 60,
        maxHp: 560 + bb.builderHallLevel * 60,
        damage: 44,
        speed: 1.2,
        range: 0.85,
        attackInterval: 1.2,
        prefersDefense: true,
        facing: x < GRID_COLS / 2 ? 1 : -1,
        lastAttackAt: simTimeRef.current - 0.5,
        lastHitAt: 0,
        alive: true,
        abilityUntil: 0,
      };
    } else if (selectedSquad === 'archer') {
      sound.playDeploy();
      unit = {
        id: `ba-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'archer',
        x,
        y,
        hp: 135 + bb.builderHallLevel * 18,
        maxHp: 135 + bb.builderHallLevel * 18,
        damage: 48,
        speed: 2.1,
        range: 2.5,
        attackInterval: 0.8,
        facing: x < GRID_COLS / 2 ? 1 : -1,
        lastAttackAt: simTimeRef.current - 0.4,
        lastHitAt: 0,
        alive: true,
        abilityUntil: 0,
      };
    } else {
      sound.playDeploy();
      unit = {
        id: `bb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'barbarian',
        x,
        y,
        hp: 175 + bb.builderHallLevel * 20,
        maxHp: 175 + bb.builderHallLevel * 20,
        damage: 42,
        speed: 2.0,
        range: 0.78,
        attackInterval: 0.72,
        facing: x < GRID_COLS / 2 ? 1 : -1,
        lastAttackAt: simTimeRef.current - 0.4,
        lastHitAt: 0,
        alive: true,
        abilityUntil: 0,
      };
    }

    unitsRef.current.push(unit);
    pushExplosion(x, y, 48, SQUAD_META[selectedSquad].color);
    const nextSquad = { ...squadRef.current, [selectedSquad]: count - 1 };
    squadRef.current = nextSquad;
    setRemainingSquad(nextSquad);
    setRenderTick((v) => v + 1);
  };

  const handleElectricHammer = () => {
    const bm = unitsRef.current.find((u) => u.type === 'battle_machine' && u.alive);
    if (!bm) {
      sound.playError();
      return;
    }
    const t = simTimeRef.current;
    if (hammerReadyAtRef.current > t) return;

    sound.playHammerSlam();
    triggerShake();
    hammerReadyAtRef.current = t + 10;
    bm.abilityUntil = t + 5;
    bm.hp = Math.min(bm.maxHp, bm.hp + Math.round(bm.maxHp * 0.35));
    pushExplosion(bm.x, bm.y, 128, '#38bdf8');
    pushFloat(bm.x, bm.y - 0.4, 'Elektrik Çəkici!', '#7dd3fc');

    // Immediate AoE shockwave damage
    for (const b of buildingsRef.current) {
      if (b.destroyed) continue;
      const bc = getBuildingCenter(b);
      if (Math.hypot(bc.x - bm.x, bc.y - bm.y) <= 2.3) {
        b.hp -= 120 + bb.battleMachineLevel * 25;
        b.lastHitAt = performance.now();
        if (b.hp <= 0) {
          b.hp = 0;
          b.destroyed = true;
          sound.playExplosion();
          pushExplosion(bc.x, bc.y, 88, '#f97316');
        }
      }
    }
    setRenderTick((v) => v + 1);
  };

  const boostActive = Boolean(bb.clockTowerBoostEndsAt && bb.clockTowerBoostEndsAt > nowMs);
  const boostRemSec = boostActive ? Math.max(0, (bb.clockTowerBoostEndsAt! - nowMs) / 1000) : 0;
  const bmAlive = unitsRef.current.some((u) => u.type === 'battle_machine' && u.alive);
  const bmCost = 1200 + bb.battleMachineLevel * 650;
  const totalPctLive = battleStage === 1 ? stage1Pct : Math.round((stage1Pct + stage2Pct) / 2);
  const ottoTasksDone = [
    bb.builderHallLevel >= 3,
    bb.battleMachineLevel >= 2,
    bb.buildings.some((b) => b.type === 'double_cannon' && b.level >= 2),
  ].filter(Boolean).length;

  return (
    <div className="relative flex flex-col h-full w-full bg-gradient-to-b from-indigo-950 via-neutral-950 to-purple-950 text-white overflow-hidden select-none">
      {/* Top Header Toolbar */}
      <header className="flex items-center justify-between px-3 sm:px-4 py-2.5 bg-neutral-950/90 border-b border-white/10 shrink-0 z-20 gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Ana ekran</span>
          </button>
          <span className="px-2 py-0.5 rounded bg-indigo-500/25 border border-indigo-400/40 text-[11px] font-extrabold text-indigo-200 truncate">
            Gecə Kəndi · BH {bb.builderHallLevel}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold tabular-nums shrink-0">
          <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-500/18 border border-amber-400/35 text-amber-200">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            {formatNumber(bb.builderGold)}
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-fuchsia-500/18 border border-fuchsia-400/35 text-fuchsia-200">
            <Droplet className="w-3.5 h-3.5 text-fuchsia-400" />
            {formatNumber(bb.builderElixir)}
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-sky-500/18 border border-sky-400/35 text-sky-200">
            <Trophy className="w-3.5 h-3.5 text-sky-400" />
            {bb.trophiesBB}
          </div>
        </div>
      </header>

      {/* Main Builder Base Dashboard */}
      <main className="relative flex-1 overflow-y-auto thin-scroll p-4 sm:p-6 flex flex-col gap-5 max-w-5xl mx-auto w-full">
        {/* Banner Card */}
        <div className="relative rounded-3xl bg-gradient-to-r from-indigo-900/80 via-purple-900/70 to-neutral-900/90 border border-white/15 p-5 sm:p-6 shadow-2xl overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-indigo-400/20 border border-indigo-300/40 text-[11px] font-extrabold text-indigo-200 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Builder Base 2.0 · OTTO Bot
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Gecə Kəndi Arena
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 max-w-lg mt-1">
              Mərhələ 1 və Mərhələ 2 real-vaxt döyüşləri, Döyüş Maşını elektrik çəkici, Çoxlu Momyol və Əzici ilə müdafiə.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-2.5 shrink-0">
            {boostActive ? (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-emerald-500/25 border border-emerald-400/40 text-xs font-bold text-emerald-200 tabular-nums">
                <Timer className="w-4 h-4 text-emerald-300 animate-spin" />
                10× Boost: {formatDuration(boostRemSec)}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleActivateClockTower}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold shadow-lg transition-transform active:scale-95 cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                Saat Qülləsi (10×)
              </button>
            )}

            <button
              type="button"
              onClick={handleStartVersusBattle}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-sm font-extrabold shadow-xl transition-transform active:scale-95 cursor-pointer"
            >
              <Swords className="w-5 h-5" />
              Versus Döyüşü
            </button>
          </div>
        </div>

        {/* Buildings & OTTO Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 rounded-2xl bg-neutral-900/80 border border-white/12 p-4 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                <Hammer className="w-4 h-4 text-amber-400" />
                Gecə Kəndi Binaları
              </h3>
              <span className="text-xs text-neutral-400 tabular-nums">
                {bb.buildings.length} tikili
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {bb.buildings.map((b) => {
                const def = BUILDING_DEFS[b.type];
                const canHarvest = b.storedResource >= 1;
                const upCost = getUpgradeCost(b.type, b.level);
                const useElixir = b.type === 'gem_mine' || b.type === 'clock_tower' || b.type === 'battle_hut';
                const canAfford = (useElixir ? bb.builderElixir : bb.builderGold) >= upCost;
                const isMax = b.level >= BB_MAX_LEVEL;
                return (
                  <div
                    key={b.id}
                    className="flex flex-col items-center justify-between gap-1.5 p-3 rounded-xl bg-neutral-950/65 border border-white/10"
                  >
                    <div className="w-12 h-12">
                      <BuildingSprite type={b.type} level={b.level} />
                    </div>
                    <div className="text-center">
                      <div className="text-xs font-bold text-white truncate max-w-[130px]">
                        {def?.name ?? b.type}
                      </div>
                      <div className="text-[10px] text-amber-300 font-semibold tabular-nums">
                        Sv.{b.level} / {BB_MAX_LEVEL}
                      </div>
                    </div>

                    <div className="w-full flex flex-col gap-1 pt-1">
                      {canHarvest && (
                        <button
                          type="button"
                          onClick={() => handleHarvestCollector(b.id)}
                          className="w-full py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-[11px] font-extrabold shadow cursor-pointer"
                        >
                          Yığ (+{Math.floor(b.storedResource)})
                        </button>
                      )}
                      {!isMax ? (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleUpgradeBBBuilding(b.id)}
                          className={`w-full flex items-center justify-center gap-1 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                            canAfford
                              ? useElixir
                                ? 'bg-fuchsia-500/25 hover:bg-fuchsia-500/40 text-fuchsia-200 border border-fuchsia-400/35 cursor-pointer'
                                : 'bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 border border-amber-400/35 cursor-pointer'
                              : 'bg-neutral-800/60 text-neutral-500 border border-white/5 cursor-not-allowed'
                          }`}
                        >
                          <ArrowUpCircle className="w-3 h-3" />
                          {formatNumber(upCost)}
                        </button>
                      ) : (
                        <span className="text-center text-[10px] font-bold text-emerald-400">MAKS</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* OTTO Bot & Battle Machine Card */}
          <div className="rounded-2xl bg-gradient-to-br from-indigo-950/85 via-neutral-900/90 to-purple-950/85 border border-white/12 p-4 shadow-xl flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-sky-300" />
                  OTTO & Döyüş Maşını
                </h3>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[10px] font-extrabold text-emerald-300">
                  {ottoTasksDone}/3
                </span>
              </div>

              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-neutral-950/60 border border-white/10">
                <div className="w-12 h-12 shrink-0">
                  <TroopSprite type="battle_machine" heroLevel={bb.battleMachineLevel} abilityActive />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">Döyüş Maşını</div>
                  <div className="text-[11px] text-sky-300 font-semibold tabular-nums">
                    Səviyyə {bb.battleMachineLevel} / {BB_MAX_LEVEL}
                  </div>
                  <div className="text-[10px] text-neutral-400">Elektrik çəkici + özünü sağaltma</div>
                </div>
              </div>

              {bb.battleMachineLevel < BB_MAX_LEVEL && (
                <button
                  type="button"
                  disabled={bb.builderElixir < bmCost}
                  onClick={handleUpgradeBattleMachine}
                  className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                    bb.builderElixir >= bmCost
                      ? 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white cursor-pointer'
                      : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                  }`}
                >
                  <ArrowUpCircle className="w-4 h-4" />
                  Yüksəlt ({formatNumber(bmCost)} Eliksir)
                </button>
              )}

              <div className="space-y-1.5 pt-2 border-t border-white/10 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-300">Builder Hall Sv.3+</span>
                  <span className={bb.builderHallLevel >= 3 ? 'text-emerald-300 font-bold' : 'text-neutral-500'}>
                    {bb.builderHallLevel >= 3 ? 'Hazır' : 'Gözləyir'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-300">Döyüş Maşını Sv.2+</span>
                  <span className={bb.battleMachineLevel >= 2 ? 'text-emerald-300 font-bold' : 'text-neutral-500'}>
                    {bb.battleMachineLevel >= 2 ? 'Hazır' : 'Gözləyir'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-300">Qoşa Top Sv.2+</span>
                  <span
                    className={
                      bb.buildings.some((b) => b.type === 'double_cannon' && b.level >= 2)
                        ? 'text-emerald-300 font-bold'
                        : 'text-neutral-500'
                    }
                  >
                    {bb.buildings.some((b) => b.type === 'double_cannon' && b.level >= 2) ? 'Hazır' : 'Gözləyir'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Real-Time Stage 1 & Stage 2 Grid Raid Modal */}
      {battleOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-neutral-950 text-white">
          {/* Raid HUD Header */}
          <div className="flex items-center justify-between px-3 py-2 bg-neutral-900/95 border-b border-white/10 shrink-0 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded bg-indigo-500/25 border border-indigo-400/40 text-[11px] font-extrabold text-indigo-200 shrink-0">
                {battleStage === 1 ? 'Mərhələ 1/2' : 'Mərhələ 2/2'}
              </span>
              <span className="text-xs font-bold text-amber-300 tabular-nums shrink-0">
                {totalPctLive}%
              </span>
              <span className="hidden sm:inline text-xs text-neutral-300 tabular-nums">
                {formatDuration(timeLeft)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {battleStage === 1 && (stage1Pct >= 50 || stage1BHDown) && battlePhase === 'battle' && (
                <button
                  type="button"
                  onClick={advanceToStage2}
                  className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-[11px] font-bold text-white cursor-pointer"
                >
                  Mərhələ 2-yə keç
                </button>
              )}
              <button
                type="button"
                onClick={() => setSpeedMult((m) => (m === 1 ? 2 : 1))}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  speedMult === 2
                    ? 'bg-amber-500/25 border-amber-400/50 text-amber-200'
                    : 'bg-white/5 border-white/10 text-neutral-300'
                }`}
              >
                <FastForward className="w-3.5 h-3.5" />
                {speedMult}×
              </button>
              {battlePhase !== 'result' && (
                <button
                  type="button"
                  onClick={() =>
                    finishVersusBattle(
                      stageRef.current === 1 ? stage1Pct : stage1DoneRef.current.pct,
                      stageRef.current === 1 ? stage1BHDown : stage1DoneRef.current.bhDown,
                      stageRef.current === 2 ? stage2Pct : 0,
                      stageRef.current === 2 ? stage2HutDown : false
                    )
                  }
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-[11px] font-bold text-white cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Bitir
                </button>
              )}
              <button
                type="button"
                onClick={() => setBattleOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-neutral-300 cursor-pointer"
                aria-label="Bağla"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 12x8 Night Battle Grid */}
          <div className="flex-1 flex items-center justify-center p-2 sm:p-4 overflow-hidden bg-gradient-to-b from-[#0b1026] via-[#131a38] to-[#0a0f1f]">
            <div
              className={`relative w-full max-w-[780px] aspect-[12/8] rounded-2xl overflow-hidden border border-indigo-400/25 shadow-2xl ${
                shake ? 'animate-bounce' : ''
              }`}
              style={{
                background:
                  battleStage === 1
                    ? 'linear-gradient(135deg, #1b2845 0%, #162436 55%, #111c2b 100%)'
                    : 'linear-gradient(135deg, #271b45 0%, #1d1938 55%, #131126 100%)',
              }}
            >
              {/* Grid cells */}
              <div className="absolute inset-0 grid grid-cols-12 grid-rows-8">
                {Array.from({ length: GRID_ROWS * GRID_COLS }).map((_, idx) => {
                  const gx = idx % GRID_COLS;
                  const gy = Math.floor(idx / GRID_COLS);
                  const perim = isPerimeter(gx, gy);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleDeployCell(gx, gy)}
                      className={`border border-white/5 transition-colors ${
                        perim
                          ? 'bg-indigo-400/[0.08] hover:bg-amber-400/25 cursor-crosshair'
                          : 'cursor-not-allowed'
                      }`}
                      aria-label={`Hücrə ${gx},${gy}`}
                    />
                  );
                })}
              </div>

              {/* Buildings */}
              {buildingsRef.current.map((b) => {
                if (b.destroyed) return null;
                const hpPct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
                return (
                  <div
                    key={b.id}
                    className="absolute pointer-events-none flex flex-col items-center justify-center"
                    style={{
                      left: `${(b.x / GRID_COLS) * 100}%`,
                      top: `${(b.y / GRID_ROWS) * 100}%`,
                      width: `${(b.width / GRID_COLS) * 100}%`,
                      height: `${(b.height / GRID_ROWS) * 100}%`,
                    }}
                  >
                    <BuildingSprite
                      type={b.type}
                      level={b.level}
                      aimAngle={b.aimAngle}
                      className="w-[92%] h-[92%] drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)]"
                    />
                    {hpPct < 100 && (
                      <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-[78%] h-1.5 rounded-full bg-black/70 overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 transition-all duration-75"
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Units */}
              {unitsRef.current.map((u) => {
                if (!u.alive) return null;
                const hpPct = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100));
                const isHero = u.type === 'battle_machine';
                return (
                  <div
                    key={u.id}
                    className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                    style={{
                      left: `${(u.x / GRID_COLS) * 100}%`,
                      top: `${(u.y / GRID_ROWS) * 100}%`,
                      width: isHero ? '46px' : '30px',
                      height: isHero ? '46px' : '30px',
                    }}
                  >
                    <TroopSprite
                      type={u.type}
                      facing={u.facing}
                      heroLevel={bb.battleMachineLevel}
                      abilityActive={u.abilityUntil > simTimeRef.current}
                    />
                    {hpPct < 100 && (
                      <div className="w-7 h-1 rounded-full bg-black/75 overflow-hidden -mt-0.5">
                        <div
                          className="h-full bg-sky-400"
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Projectiles */}
              {projectilesRef.current.map((p) => {
                const cx = p.fromX + (p.toX - p.fromX) * p.progress;
                const cy = p.fromY + (p.toY - p.fromY) * p.progress;
                return (
                  <div
                    key={p.id}
                    className="absolute rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 shadow-md"
                    style={{
                      left: `${(cx / GRID_COLS) * 100}%`,
                      top: `${(cy / GRID_ROWS) * 100}%`,
                      width: p.size,
                      height: p.size,
                      backgroundColor: p.color,
                    }}
                  />
                );
              })}

              {/* Explosions */}
              {explosionsRef.current.map((e) => (
                <div
                  key={e.id}
                  className="absolute rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 animate-ping opacity-70"
                  style={{
                    left: `${e.x}%`,
                    top: `${e.y}%`,
                    width: e.size * 0.65,
                    height: e.size * 0.65,
                    backgroundColor: e.color,
                  }}
                />
              ))}

              {/* Floating texts */}
              {floatsRef.current.map((f) => (
                <div
                  key={f.id}
                  className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 text-xs font-extrabold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap"
                  style={{ left: `${f.x}%`, top: `${f.y}%`, color: f.color }}
                >
                  {f.text}
                </div>
              ))}

              {/* Stage 2 Transition Banner */}
              {battlePhase === 'transition' && (
                <div className="absolute inset-0 bg-indigo-950/80 backdrop-blur-xs flex items-center justify-center z-30">
                  <div className="px-6 py-4 rounded-2xl bg-neutral-900 border border-indigo-400/50 text-center shadow-2xl animate-pop-in">
                    <div className="text-xs font-bold text-indigo-300 uppercase">Mərhələ 2 Başlayır</div>
                    <div className="font-display text-xl font-bold text-white mt-1">
                      Sağ qalanlar +2 Barbar dəstəyi ilə hücuma keçir!
                    </div>
                  </div>
                </div>
              )}

              {battlePhase === 'scout' && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-neutral-950/85 border border-amber-400/40 text-[11px] font-bold text-amber-200 pointer-events-none">
                  Başlamaq üçün işıqlı kənar xanalara toxun!
                </div>
              )}
            </div>
          </div>

          {/* Bottom Deployment Bar */}
          {battlePhase !== 'result' && (
            <div className="flex items-center justify-center gap-2 px-3 py-2 bg-neutral-900/95 border-t border-white/10 shrink-0 overflow-x-auto">
              {(['battle_machine', 'barbarian', 'archer', 'giant'] as SquadType[]).map((type) => {
                const meta = SQUAD_META[type];
                const count = remainingSquad[type];
                const active = selectedSquad === type && count > 0;
                return (
                  <button
                    key={type}
                    type="button"
                    disabled={count <= 0}
                    onClick={() => {
                      sound.playTap();
                      setSelectedSquad(type);
                    }}
                    className={`flex flex-col items-center px-3 py-1.5 rounded-xl border min-w-[74px] transition-all tabular-nums ${
                      active
                        ? 'bg-amber-500/25 border-amber-400 scale-105 cursor-pointer'
                        : count > 0
                        ? 'bg-neutral-800/85 border-white/15 hover:bg-neutral-700 cursor-pointer'
                        : 'bg-neutral-900/50 border-white/5 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div className="w-8 h-8">
                      <TroopSprite type={type} heroLevel={bb.battleMachineLevel} />
                    </div>
                    <span className="text-[10px] font-bold text-white leading-tight truncate max-w-[68px]">
                      {meta.label}
                    </span>
                    <span className="text-[10px] font-extrabold text-amber-300 leading-tight">×{count}</span>
                  </button>
                );
              })}

              {bmAlive && (
                <button
                  type="button"
                  disabled={hammerCooldown > 0}
                  onClick={handleElectricHammer}
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-extrabold transition-all shrink-0 ${
                    hammerCooldown <= 0
                      ? 'bg-sky-500 hover:bg-sky-400 text-neutral-950 border-sky-300 shadow-lg cursor-pointer'
                      : 'bg-neutral-800 text-neutral-400 border-white/10 cursor-not-allowed'
                  }`}
                >
                  <Zap className="w-4 h-4" />
                  {hammerCooldown <= 0 ? 'Elektrik Çəkici' : `${Math.ceil(hammerCooldown)}s`}
                </button>
              )}
            </div>
          )}

          {/* Result Overlay */}
          {battlePhase === 'result' && resultData && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
              <div className="w-full max-w-md rounded-3xl bg-neutral-900 border border-white/15 p-6 text-center shadow-2xl animate-pop-in space-y-4">
                <div className="flex items-center justify-center gap-1.5">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <Star
                      key={n}
                      className={`w-7 h-7 ${
                        n <= resultData.stars ? 'text-amber-400 fill-amber-400' : 'text-neutral-700'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-center gap-2">
                  {resultData.victory ? (
                    <Trophy className="w-6 h-6 text-emerald-400" />
                  ) : (
                    <Shield className="w-6 h-6 text-rose-400" />
                  )}
                  <h4 className="font-display text-2xl font-bold text-white">
                    {resultData.victory ? 'Versus Qələbəsi!' : 'Döyüş Bitdi'}
                  </h4>
                </div>
                <p className="text-xs text-neutral-300 tabular-nums">
                  Ümumi dağıntı: {resultData.totalPct}% · {resultData.stars}/6 Ulduz
                </p>

                <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                  <div className="rounded-xl bg-amber-500/15 border border-amber-400/30 p-2.5">
                    <div className="text-neutral-400 text-[10px]">Qızıl</div>
                    <div className="font-extrabold text-amber-300">+{formatNumber(resultData.gold)}</div>
                  </div>
                  <div className="rounded-xl bg-fuchsia-500/15 border border-fuchsia-400/30 p-2.5">
                    <div className="text-neutral-400 text-[10px]">Eliksir</div>
                    <div className="font-extrabold text-fuchsia-300">+{formatNumber(resultData.elixir)}</div>
                  </div>
                  <div className="rounded-xl bg-sky-500/15 border border-sky-400/30 p-2.5">
                    <div className="text-neutral-400 text-[10px]">Kubok</div>
                    <div className="font-extrabold text-sky-300">
                      {resultData.trophyDelta >= 0 ? `+${resultData.trophyDelta}` : resultData.trophyDelta}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleStartVersusBattle}
                    className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-extrabold cursor-pointer"
                  >
                    Yeni Versus
                  </button>
                  <button
                    type="button"
                    onClick={() => setBattleOpen(false)}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
                  >
                    Gecə Kəndinə qayıt
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
