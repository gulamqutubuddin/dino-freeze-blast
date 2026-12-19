import React, { useEffect, useRef } from 'react';
import {
  ActiveEnemy,
  ActivePowerUp,
  CannonDefinition,
  EnemyType,
  FloatingText,
  FreezeStage,
  LevelDefinition,
  LevelResultSummary,
  MovementPattern,
  Particle,
  PowerUpType,
  Projectile,
  SaveData,
} from '../types/game';
import type { SuperFreezeOfferReason } from '../components/RewardedVideo';
import { audioManager } from './AudioManager';
import { ACHIEVEMENTS, CANNONS, ENEMY_CONFIGS, POWERUP_INFO } from './GameData';
import {
  drawAimReticle,
  drawEnemyCharacter,
  drawPowerUpOrb,
  drawWaterIceCannon,
  drawWorldBackground,
  projectEnemyToScreen,
} from './SpriteRenderer';

export interface HudSnapshot {
  score: number;
  wave: number;
  totalWaves: number;
  isBossWave: boolean;
  bossName?: string;
  bossFreezePct?: number;
  shield: number;
  canSuperFreeze: boolean;
  combo: number;
  multiplier: number;
  accuracy: number;
  crystalsEarnedThisRun: number;
  activeBuffs: {
    waterStorm: number;
    rapidFreeze: number;
    scoreMultiplier: number;
  };
  waveBannerText: string | null;
}

interface GameCanvasProps {
  level: LevelDefinition;
  saveData: SaveData;
  isPaused: boolean;
  superFreezeTriggerCount: number;
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onPauseRequest: () => void;
  onSuperFreezeOffer: (reason: SuperFreezeOfferReason) => void;
  onLevelEnd: (summary: LevelResultSummary) => void;
}

const MAX_PROJECTILES = 140;
const MAX_PARTICLES = 450;
// Offer Super Freeze when this many creatures are still moving, but not too often.
const CROWD_SIZE = 5;
const CROWD_OFFER_COOLDOWN = 30; // seconds

const isMoving = (enemy: ActiveEnemy) =>
  enemy.freezeStage !== 'STATUE' && enemy.freezeStage !== 'SHATTERED';

export const GameCanvas: React.FC<GameCanvasProps> = ({
  level,
  saveData,
  isPaused,
  superFreezeTriggerCount,
  onHudUpdate,
  onPauseRequest,
  onSuperFreezeOffer,
  onLevelEnd,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef<boolean>(isPaused);
  pausedRef.current = isPaused;

  const saveRef = useRef<SaveData>(saveData);
  saveRef.current = saveData;

  const offerRef = useRef(onSuperFreezeOffer);
  offerRef.current = onSuperFreezeOffer;

  const lastSuperTriggerRef = useRef<number>(superFreezeTriggerCount);

  // Mutable high-frequency game engine state (no React re-renders per frame)
  const engineRef = useRef<{
    width: number;
    height: number;
    time: number;
    aimX: number;
    aimY: number;
    isFiring: boolean;
    recoil: number;
    shotCooldown: number;
    score: number;
    wave: number;
    waveState: 'BANNER' | 'SPAWNING' | 'CLEARING' | 'COMPLETE';
    waveBannerTimer: number;
    waveBannerText: string | null;
    enemiesToSpawn: EnemyType[];
    spawnTimer: number;
    enemies: ActiveEnemy[];
    projectiles: Projectile[];
    particles: Particle[];
    floatingTexts: FloatingText[];
    powerUps: ActivePowerUp[];
    powerUpSpawnTimer: number;
    shield: number;
    crowdOfferCooldown: number;
    bossOffered: boolean;
    superFreezeSequenceTimer: number; // > 0 during cinematic Super Freeze Blast
    combo: number;
    maxCombo: number;
    shotsFired: number;
    shotsHit: number;
    frozenCount: number;
    shatteredCount: number;
    dinosFrozenRun: number;
    dragonsFrozenRun: number;
    bossDefeatedRun: number;
    crystalsEarnedRun: number;
    screenShake: number;
    screenFlash: number;
    shockwaveRadius: number;
    shockwaveAlpha: number;
    buffs: {
      waterStorm: number;
      rapidFreeze: number;
      scoreMultiplier: number;
    };
    ended: boolean;
  } | null>(null);

  // Fire the Super Freeze Blast once the player has earned it
  useEffect(() => {
    if (superFreezeTriggerCount > lastSuperTriggerRef.current) {
      lastSuperTriggerRef.current = superFreezeTriggerCount;
      triggerSuperFreezeBlast();
    }
  }, [superFreezeTriggerCount]);

  function getMultiplier(combo: number): number {
    if (combo >= 10) return 5;
    if (combo >= 5) return 3;
    if (combo >= 3) return 2;
    return 1;
  }

  function spawnParticle(
    eng: NonNullable<typeof engineRef.current>,
    opts: Partial<Particle> & { x: number; y: number }
  ) {
    const slot = eng.particles.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.x = opts.x;
    slot.y = opts.y;
    slot.vx = opts.vx ?? (Math.random() - 0.5) * 180;
    slot.vy = opts.vy ?? (Math.random() - 0.5) * 180;
    slot.size = opts.size ?? 6;
    slot.color = opts.color ?? '#38bdf8';
    slot.alpha = 1;
    slot.life = 0;
    slot.maxLife = opts.maxLife ?? 0.55;
    slot.gravity = opts.gravity ?? 240;
    slot.rotation = Math.random() * Math.PI * 2;
    slot.vRot = (Math.random() - 0.5) * 8;
    slot.shape = opts.shape ?? 'CIRCLE';
  }

  function addFloatingText(
    eng: NonNullable<typeof engineRef.current>,
    x: number,
    y: number,
    text: string,
    color: string,
    kind: FloatingText['kind'] = 'NORMAL',
    subText?: string
  ) {
    eng.floatingTexts.push({
      id: `${performance.now()}-${Math.random()}`,
      x,
      y,
      vy: kind === 'BOSS' || kind === 'PERFECT' ? -65 : -50,
      text,
      subText,
      color,
      scale: kind === 'BOSS' ? 1.45 : kind === 'PERFECT' || kind === 'COMBO' ? 1.2 : 1.0,
      life: 0,
      maxLife: kind === 'BOSS' ? 1.5 : 1.05,
      kind,
    });
  }

  function triggerSuperFreezeBlast() {
    const eng = engineRef.current;
    if (!eng || eng.ended || eng.superFreezeSequenceTimer > 0) {
      return;
    }

    eng.superFreezeSequenceTimer = 1.35; // 0.7s freeze statue pause + shatter climax!
    eng.screenFlash = 0.85;
    eng.screenShake = saveRef.current.settings.reducedMotion ? 0 : 18;
    eng.shockwaveRadius = 20;
    eng.shockwaveAlpha = 1;
    audioManager.playSuperFreezeBlast();

    addFloatingText(
      eng,
      eng.width * 0.5,
      eng.height * 0.36,
      'SUPER FREEZE BLAST!',
      '#67e8f9',
      'BOSS',
      'ARCTIC SHOCKWAVE!'
    );

    // Freeze all active enemies into 100% Frozen Ice Statues!
    eng.enemies.forEach((enemy) => {
      if (enemy.freezeStage !== 'SHATTERED') {
        if (enemy.freezeStage !== 'STATUE') {
          eng.frozenCount++;
          if (enemy.config.category === 'DINO') eng.dinosFrozenRun++;
          if (enemy.config.category === 'DRAGON') eng.dragonsFrozenRun++;
        }
        enemy.freezeAmount = 100;
        enemy.freezeStage = 'STATUE';
        enemy.statueTimer = 0.65; // Shatter together after dramatic pause!
      }
    });
  }

  function canOfferSuperFreeze(eng: NonNullable<typeof engineRef.current>) {
    return !eng.ended && eng.superFreezeSequenceTimer === 0 && eng.enemies.some(isMoving);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize object pools
    const projectiles: Projectile[] = Array.from({ length: MAX_PROJECTILES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetZ: 0.5,
      size: 8,
      color: '#38bdf8',
      glowColor: '#bae6fd',
      freezePower: 4,
      isIceCrystal: false,
      life: 0,
      maxLife: 1,
    }));

    const particles: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 6,
      color: '#38bdf8',
      alpha: 1,
      life: 0,
      maxLife: 0.5,
      gravity: 200,
      rotation: 0,
      vRot: 0,
      shape: 'CIRCLE',
    }));

    const parentEl = canvas.parentElement;
    const initWidth = parentEl ? parentEl.clientWidth : window.innerWidth;
    const initHeight = parentEl ? parentEl.clientHeight : window.innerHeight;
    canvas.width = initWidth;
    canvas.height = initHeight;

    engineRef.current = {
      width: initWidth,
      height: initHeight,
      time: 0,
      aimX: initWidth * 0.5,
      aimY: initHeight * 0.48,
      isFiring: false,
      recoil: 0,
      shotCooldown: 0,
      score: 0,
      wave: 1,
      waveState: 'BANNER',
      waveBannerTimer: 1.8,
      waveBannerText: 'WAVE 01',
      enemiesToSpawn: [],
      spawnTimer: 0,
      enemies: [],
      projectiles,
      particles,
      floatingTexts: [],
      powerUps: [],
      powerUpSpawnTimer: 6.5,
      shield: 100,
      crowdOfferCooldown: 0,
      bossOffered: false,
      superFreezeSequenceTimer: 0,
      combo: 0,
      maxCombo: 0,
      shotsFired: 0,
      shotsHit: 0,
      frozenCount: 0,
      shatteredCount: 0,
      dinosFrozenRun: 0,
      dragonsFrozenRun: 0,
      bossDefeatedRun: 0,
      crystalsEarnedRun: 0,
      screenShake: 0,
      screenFlash: 0,
      shockwaveRadius: 0,
      shockwaveAlpha: 0,
      buffs: {
        waterStorm: 0,
        rapidFreeze: 0,
        scoreMultiplier: 0,
      },
      ended: false,
    };

    audioManager.startMusic(level.theme);

    const buildWaveQueue = (waveNum: number): EnemyType[] => {
      const isBossWave = waveNum === level.waves;
      if (isBossWave) {
        audioManager.playBossAppear();
        return ['BOSS_DRAGON', ...level.enemyPool.slice(0, 3)];
      }
      const count = 5 + waveNum * 2 + level.id;
      const list: EnemyType[] = [];
      for (let i = 0; i < count; i++) {
        const pick = level.enemyPool[(i + waveNum) % level.enemyPool.length];
        list.push(pick);
      }
      return list;
    };

    const spawnEnemyFromType = (
      eng: NonNullable<typeof engineRef.current>,
      type: EnemyType,
      customZ = 0.16
    ) => {
      const config = ENEMY_CONFIGS[type];
      const patterns: MovementPattern[] = config.isFlying
        ? ['FLYING', 'DIVING', 'ZIG_ZAG', 'DODGING']
        : ['WALKING', 'ZIG_ZAG', 'JUMPING', 'DODGING', 'SWARMING'];
      const chosenPattern =
        type === 'BOSS_DRAGON'
          ? 'BOSS_PHASE'
          : Math.random() < 0.65
          ? config.defaultPattern
          : patterns[Math.floor(Math.random() * patterns.length)];

      const startX = type === 'BOSS_DRAGON' ? 0 : (Math.random() - 0.5) * 1.45;
      eng.enemies.push({
        id: `${performance.now()}-${Math.random()}`,
        type,
        config,
        x: startX,
        yOffset: 0,
        z: customZ,
        vx: (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.25),
        vz: config.speed * (0.9 + eng.wave * 0.05) * (0.85 + level.difficultyMultiplier * 0.15),
        pattern: chosenPattern,
        phaseTimer: Math.random() * 4,
        jumpPhase: 0,
        freezeAmount: 0,
        freezeStage: 'NORMAL',
        statueTimer: 0.85,
        hitFlash: 0,
        facing: 1,
        walkCycle: Math.random() * 6,
        bossPhase: 1,
      });
    };

    const shatterEnemy = (eng: NonNullable<typeof engineRef.current>, enemy: ActiveEnemy) => {
      if (enemy.freezeStage === 'SHATTERED') return;
      enemy.freezeStage = 'SHATTERED';
      eng.shatteredCount++;
      eng.combo++;
      if (eng.combo > eng.maxCombo) eng.maxCombo = eng.combo;

      const mult =
        getMultiplier(eng.combo) * (eng.buffs.scoreMultiplier > 0 ? 2 : 1);
      const isBoss = enemy.config.category === 'BOSS';
      const basePts = isBoss ? 1000 : 150 + enemy.config.scoreValue;
      const comboBonus = eng.combo > 1 ? eng.combo * 35 : 0;
      const totalPts = (basePts + comboBonus) * mult;

      eng.score += totalPts;
      const crystalGain = enemy.config.crystalReward;
      eng.crystalsEarnedRun += crystalGain;
      if (isBoss) eng.bossDefeatedRun++;

      if (!saveRef.current.settings.reducedMotion) {
        eng.screenShake = Math.max(eng.screenShake, isBoss ? 22 : 9);
      }
      if (isBoss) {
        eng.screenFlash = 0.75;
      }

      audioManager.playShatter(eng.combo);

      const { screenX, screenY, scale } = projectEnemyToScreen(enemy, eng.width, eng.height);

      // Explosion of Ice Cubes, Crystal Shards, Snow & Sparkles!
      const burstCount = isBoss ? 75 : 28;
      for (let i = 0; i < burstCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (80 + Math.random() * (isBoss ? 380 : 240)) * Math.max(0.7, scale);
        const shapes: Particle['shape'][] = ['ICE_CUBE', 'SHARD', 'SPARKLE', 'SNOW'];
        const colors = ['#ffffff', '#bae6fd', '#38bdf8', '#67e8f9', '#fef08a'];
        spawnParticle(eng, {
          x: screenX + (Math.random() - 0.5) * 30,
          y: screenY + (Math.random() - 0.5) * 30,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 90,
          size: (6 + Math.random() * 10) * scale,
          color: colors[i % colors.length],
          maxLife: 0.55 + Math.random() * 0.45,
          gravity: 340,
          shape: shapes[i % shapes.length],
        });
      }

      addFloatingText(
        eng,
        screenX,
        screenY - 20,
        isBoss ? `MEGA ICE SHATTER! +${totalPts}` : `+${totalPts}`,
        isBoss ? '#fef08a' : mult > 1 ? '#67e8f9' : '#ffffff',
        isBoss ? 'BOSS' : mult > 1 ? 'COMBO' : 'PERFECT',
        eng.combo >= 3 ? `COMBO x${eng.combo}! (+${crystalGain} GEMS)` : `SHATTER! +${crystalGain} GEMS`
      );
    };

    const collectPowerUp = (eng: NonNullable<typeof engineRef.current>, pu: ActivePowerUp) => {
      const info = POWERUP_INFO[pu.type];
      audioManager.playPowerUp();
      const px = pu.x * eng.width;
      const py = pu.y * eng.height;

      for (let i = 0; i < 20; i++) {
        spawnParticle(eng, {
          x: px,
          y: py,
          vx: (Math.random() - 0.5) * 260,
          vy: (Math.random() - 0.5) * 260,
          size: 8,
          color: info.color,
          shape: 'SPARKLE',
          gravity: 80,
        });
      }

      addFloatingText(eng, px, py - 15, info.label, info.color, 'POWERUP', info.name);

      if (pu.type === 'MEGA_FREEZE') {
        eng.enemies.forEach((e) => {
          if (e.freezeStage !== 'STATUE' && e.freezeStage !== 'SHATTERED') {
            e.freezeAmount = Math.min(100, e.freezeAmount + 45);
            if (e.freezeAmount >= 100) {
              e.freezeStage = 'STATUE';
              e.statueTimer = 0.75;
              eng.frozenCount++;
            }
          }
        });
      } else if (pu.type === 'WATER_STORM') {
        eng.buffs.waterStorm = info.duration;
      } else if (pu.type === 'RAPID_FREEZE') {
        eng.buffs.rapidFreeze = info.duration;
      } else if (pu.type === 'SHIELD') {
        eng.shield = Math.min(100, eng.shield + 35);
      } else if (pu.type === 'SCORE_MULTIPLIER') {
        eng.buffs.scoreMultiplier = info.duration;
      } else if (pu.type === 'CRYSTAL_BONUS') {
        eng.crystalsEarnedRun += 35;
        eng.score += 500;
      } else if (pu.type === 'ICE_BOMB') {
        eng.shockwaveRadius = 25;
        eng.shockwaveAlpha = 0.9;
        eng.enemies.forEach((e) => {
          if (e.freezeStage !== 'STATUE' && e.freezeStage !== 'SHATTERED') {
            e.freezeAmount = 100;
            e.freezeStage = 'STATUE';
            e.statueTimer = 0.55;
            eng.frozenCount++;
          }
        });
      }
    };

    const finishLevel = (eng: NonNullable<typeof engineRef.current>, victory: boolean) => {
      if (eng.ended) return;
      eng.ended = true;
      if (victory) {
        audioManager.playLevelComplete();
      }

      const accuracy =
        eng.shotsFired > 0
          ? Math.min(100, Math.round((eng.shotsHit / eng.shotsFired) * 100))
          : 100;
      const starsEarned = !victory
        ? 0
        : eng.shield >= 75
        ? 3
        : eng.shield >= 40
        ? 2
        : 1;

      const bonusCrystals = victory ? level.id * 25 + starsEarned * 15 : 10;
      const totalCrystals = eng.crystalsEarnedRun + bonusCrystals;

      // Check newly unlocked achievements
      const currentSave = saveRef.current;
      const updatedStats = {
        ...currentSave.stats,
        dinosFrozen: currentSave.stats.dinosFrozen + eng.dinosFrozenRun,
        dragonsFrozen: currentSave.stats.dragonsFrozen + eng.dragonsFrozenRun,
        maxComboReached: Math.max(currentSave.stats.maxComboReached, eng.maxCombo),
        bossesDefeated: currentSave.stats.bossesDefeated + eng.bossDefeatedRun,
        totalCrystalsEarned: currentSave.stats.totalCrystalsEarned + totalCrystals,
        totalShatters: currentSave.stats.totalShatters + eng.shatteredCount,
      };

      const newlyUnlocked = ACHIEVEMENTS.filter(
        (ach) =>
          !currentSave.claimedAchievements.includes(ach.id) &&
          updatedStats[ach.statKey] >= ach.target
      );

      onLevelEnd({
        levelId: level.id,
        victory,
        score: eng.score,
        maxCombo: Math.max(1, eng.maxCombo),
        accuracy,
        frozenCount: eng.frozenCount,
        shatteredCount: eng.shatteredCount,
        starsEarned,
        crystalsEarned: totalCrystals,
        newAchievements: newlyUnlocked,
      });
    };

    // Input Event Listeners (Desktop Mouse + Mobile Multi-Touch + Keyboard)
    const updatePointerPos = (clientX: number, clientY: number) => {
      const eng = engineRef.current;
      if (!eng) return;
      const rect = canvas.getBoundingClientRect();
      eng.aimX = clientX - rect.left;
      eng.aimY = Math.min(eng.height - 85, clientY - rect.top);
    };

    const tryTapPowerUp = (x: number, y: number): boolean => {
      const eng = engineRef.current;
      if (!eng) return false;
      for (let i = eng.powerUps.length - 1; i >= 0; i--) {
        const pu = eng.powerUps[i];
        const px = pu.x * eng.width;
        const py = pu.y * eng.height;
        if (Math.hypot(x - px, y - py) <= 48) {
          collectPowerUp(eng, pu);
          eng.powerUps.splice(i, 1);
          return true;
        }
      }
      return false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (pausedRef.current) return;
      updatePointerPos(e.clientX, e.clientY);
      const eng = engineRef.current;
      if (!eng) return;
      tryTapPowerUp(eng.aimX, eng.aimY);
      eng.isFiring = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pausedRef.current) return;
      updatePointerPos(e.clientX, e.clientY);
    };

    const onPointerUp = () => {
      const eng = engineRef.current;
      if (eng) eng.isFiring = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        const eng = engineRef.current;
        if (!pausedRef.current && eng && canOfferSuperFreeze(eng)) offerRef.current('REQUEST');
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        onPauseRequest();
      }
    };

    const onResize = () => {
      const eng = engineRef.current;
      if (!eng || !canvas) return;
      const container = canvas.parentElement;
      eng.width = container ? container.clientWidth : window.innerWidth;
      eng.height = container ? container.clientHeight : window.innerHeight;
      canvas.width = eng.width;
      canvas.height = eng.height;
    };

    const onVisibilityChange = () => {
      if (document.hidden && !pausedRef.current) {
        onPauseRequest();
      }
    };

    const resizeObs =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(() => onResize())
        : null;
    if (resizeObs && canvas.parentElement) {
      resizeObs.observe(canvas.parentElement);
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Main 60FPS Animation Loop
    let animId = 0;
    let lastTime = performance.now();
    let hudSyncTimer = 0;

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const eng = engineRef.current;
      if (!eng || eng.ended) return;

      if (!pausedRef.current) {
        // Time-slow effect during Super Freeze Blast
        const timeScale = eng.superFreezeSequenceTimer > 0.65 ? 0.25 : 1.0;
        const dt = rawDt * timeScale;
        eng.time += dt;

        // Update active buffs
        if (eng.buffs.waterStorm > 0) eng.buffs.waterStorm = Math.max(0, eng.buffs.waterStorm - rawDt);
        if (eng.buffs.rapidFreeze > 0) eng.buffs.rapidFreeze = Math.max(0, eng.buffs.rapidFreeze - rawDt);
        if (eng.buffs.scoreMultiplier > 0)
          eng.buffs.scoreMultiplier = Math.max(0, eng.buffs.scoreMultiplier - rawDt);

        if (eng.superFreezeSequenceTimer > 0) {
          eng.superFreezeSequenceTimer = Math.max(0, eng.superFreezeSequenceTimer - rawDt);
        }

        // Ambient Snow / Sparkles in Arena
        if (Math.random() < 0.35) {
          spawnParticle(eng, {
            x: Math.random() * eng.width,
            y: -10,
            vx: (Math.random() - 0.5) * 30,
            vy: 45 + Math.random() * 45,
            size: 3 + Math.random() * 4,
            color: level.theme === 'LAVA_ISLAND' ? '#fde047' : '#e0f2fe',
            gravity: 0,
            maxLife: 3.5,
            shape: 'SNOW',
          });
        }

        // Wave Progression State Machine
        if (eng.waveState === 'BANNER') {
          eng.waveBannerTimer -= rawDt;
          if (eng.waveBannerTimer <= 0) {
            eng.waveBannerText = null;
            eng.enemiesToSpawn = buildWaveQueue(eng.wave);
            eng.spawnTimer = 0.2;
            eng.waveState = 'SPAWNING';
          }
        } else if (eng.waveState === 'SPAWNING') {
          eng.spawnTimer -= dt;
          if (eng.spawnTimer <= 0 && eng.enemiesToSpawn.length > 0) {
            const nextType = eng.enemiesToSpawn.shift()!;
            spawnEnemyFromType(eng, nextType);
            // Swarming baby raptors spawn a buddy alongside them!
            if (nextType === 'BABY_RAPTOR' && Math.random() < 0.55) {
              spawnEnemyFromType(eng, 'BABY_RAPTOR', 0.14);
            }
            eng.spawnTimer = Math.max(0.85, 1.9 - eng.wave * 0.14);
          }
          if (eng.enemiesToSpawn.length === 0) {
            eng.waveState = 'CLEARING';
          }
        } else if (eng.waveState === 'CLEARING') {
          if (eng.enemies.length === 0) {
            if (eng.wave < level.waves) {
              eng.wave++;
              eng.waveState = 'BANNER';
              eng.waveBannerTimer = 1.9;
              eng.waveBannerText =
                eng.wave === level.waves
                  ? `BOSS WAVE — ${level.bossName.toUpperCase()}!`
                  : `WAVE 0${eng.wave}`;
            } else {
              eng.waveState = 'COMPLETE';
              finishLevel(eng, true);
              return;
            }
          }
        }

        // Spawn collectible floating Power-Ups periodically
        eng.powerUpSpawnTimer -= rawDt;
        if (eng.powerUpSpawnTimer <= 0 && eng.powerUps.length < 2) {
          const allPowerUps: PowerUpType[] = [
            'MEGA_FREEZE',
            'WATER_STORM',
            'RAPID_FREEZE',
            'SHIELD',
            'SCORE_MULTIPLIER',
            'CRYSTAL_BONUS',
            'ICE_BOMB',
          ];
          const chosen = allPowerUps[Math.floor(Math.random() * allPowerUps.length)];
          eng.powerUps.push({
            id: `${performance.now()}`,
            type: chosen,
            x: 0.2 + Math.random() * 0.6,
            y: 0.28 + Math.random() * 0.35,
            bobPhase: Math.random() * Math.PI * 2,
            life: 0,
            maxLife: 11,
            freezeProgress: 0,
          });
          eng.powerUpSpawnTimer = 9.5 + Math.random() * 4;
        }

        // Update Power-Ups
        for (let i = eng.powerUps.length - 1; i >= 0; i--) {
          const pu = eng.powerUps[i];
          pu.life += rawDt;
          if (pu.life >= pu.maxLife) {
            eng.powerUps.splice(i, 1);
          }
        }

        // Cannon Firing & Water/Ice Stream Spawning
        const cannonDef: CannonDefinition = CANNONS[saveRef.current.selectedCannon];
        const cannonLvl = saveRef.current.cannonLevels[cannonDef.id] || 1;
        const effectiveRate =
          cannonDef.fireRateBase *
          (1 + (cannonLvl - 1) * 0.14) *
          (eng.buffs.rapidFreeze > 0 ? 1.55 : 1);
        const effectivePower =
          cannonDef.freezePowerBase * (1 + (cannonLvl - 1) * 0.2);

        eng.shotCooldown = Math.max(0, eng.shotCooldown - rawDt);
        eng.recoil = Math.max(0, eng.recoil - rawDt * 6);

        if (eng.isFiring && eng.shotCooldown <= 0) {
          eng.shotCooldown = 1 / effectiveRate;
          eng.recoil = 1;
          audioManager.playShoot(eng.buffs.rapidFreeze > 0 ? 1.2 : 1.0);

          const pivotX = eng.width * 0.5;
          const pivotY = eng.height - 42;
          const baseAngle = Math.atan2(eng.aimY - pivotY, eng.aimX - pivotX);
          const streamCount =
            eng.buffs.waterStorm > 0
              ? Math.max(3, cannonDef.spreadCount + 2)
              : cannonDef.spreadCount;

          for (let s = 0; s < streamCount; s++) {
            const spreadOffset =
              streamCount === 1 ? 0 : (s - (streamCount - 1) / 2) * 0.085;
            const shotAngle = baseAngle + spreadOffset + (Math.random() - 0.5) * 0.03;
            const speed = 1050;
            const slot = eng.projectiles.find((p) => !p.active);
            if (slot) {
              eng.shotsFired++;
              slot.active = true;
              slot.x = pivotX + Math.cos(shotAngle) * 75;
              slot.y = pivotY + Math.sin(shotAngle) * 75;
              slot.vx = Math.cos(shotAngle) * speed;
              slot.vy = Math.sin(shotAngle) * speed;
              slot.size = 10 + cannonLvl * 1.5;
              slot.color = cannonDef.streamColor;
              slot.glowColor = cannonDef.glowColor;
              slot.freezePower = effectivePower;
              slot.isIceCrystal = Math.random() < 0.45;
              slot.life = 0;
              slot.maxLife = 1.1;
            }
          }
        }

        // Update Projectiles & Check Collisions
        eng.projectiles.forEach((proj) => {
          if (!proj.active) return;
          proj.life += rawDt;
          proj.x += proj.vx * rawDt;
          proj.y += proj.vy * rawDt;

          // Trail water droplets / bubbles
          if (Math.random() < 0.35) {
            spawnParticle(eng, {
              x: proj.x,
              y: proj.y,
              vx: (Math.random() - 0.5) * 40,
              vy: (Math.random() - 0.5) * 40,
              size: 4 + Math.random() * 4,
              color: proj.glowColor,
              gravity: 40,
              maxLife: 0.25,
              shape: 'BUBBLE',
            });
          }

          if (
            proj.life >= proj.maxLife ||
            proj.x < -50 ||
            proj.x > eng.width + 50 ||
            proj.y < -50 ||
            proj.y > eng.height + 50
          ) {
            proj.active = false;
            return;
          }

          // Check Power-Up hit by water stream!
          for (let i = eng.powerUps.length - 1; i >= 0; i--) {
            const pu = eng.powerUps[i];
            const px = pu.x * eng.width;
            const py = pu.y * eng.height;
            if (Math.hypot(proj.x - px, proj.y - py) < 38) {
              proj.active = false;
              eng.shotsHit++;
              collectPowerUp(eng, pu);
              eng.powerUps.splice(i, 1);
              return;
            }
          }

          // Check Enemy Collision (front-to-back depth priority)
          for (let i = eng.enemies.length - 1; i >= 0; i--) {
            const enemy = eng.enemies[i];
            if (enemy.freezeStage === 'SHATTERED') continue;
            const { screenX, screenY, scale } = projectEnemyToScreen(
              enemy,
              eng.width,
              eng.height
            );
            const hitRadius = enemy.config.baseRadius * scale * 1.05;

            if (Math.hypot(proj.x - screenX, proj.y - screenY) <= hitRadius) {
              proj.active = false;
              eng.shotsHit++;
              enemy.hitFlash = 0.09;

              // Dodging enemies playfully sidestep when hit!
              if (enemy.pattern === 'DODGING' && enemy.freezeStage !== 'STATUE') {
                enemy.vx = (Math.random() < 0.5 ? -1 : 1) * 0.75;
              }

              // Spawn Water Splash & Ice Sparkles on impact
              for (let k = 0; k < 5; k++) {
                spawnParticle(eng, {
                  x: proj.x,
                  y: proj.y,
                  vx: (Math.random() - 0.5) * 210,
                  vy: (Math.random() - 0.5) * 210 - 40,
                  size: 5 + Math.random() * 5,
                  color: k % 2 === 0 ? '#bae6fd' : '#ffffff',
                  maxLife: 0.35,
                  gravity: 220,
                  shape: k % 2 === 0 ? 'BUBBLE' : 'SPARKLE',
                });
              }

              // If already a 100% Frozen Statue, shooting it accelerates the SHATTER!
              if (enemy.freezeStage === 'STATUE') {
                enemy.statueTimer -= 0.24;
                if (enemy.statueTimer <= 0) {
                  shatterEnemy(eng, enemy);
                }
                break;
              }

              // Apply Freeze Progress
              const prevFreeze = enemy.freezeAmount;
              const deltaFreeze =
                (proj.freezePower / enemy.config.baseFreezeRequired) * 100;
              enemy.freezeAmount = Math.min(100, enemy.freezeAmount + deltaFreeze);
              eng.score += 10;

              audioManager.playSplash(enemy.freezeAmount);

              // Check Stage Milestones (+25% Chilled, +50% Frozen, 100% Perfect Freeze Statue!)
              if (prevFreeze < 25 && enemy.freezeAmount >= 25) {
                enemy.freezeStage = 'CHILLED';
                eng.score += 25;
                addFloatingText(eng, screenX, screenY - 30, 'CHILLED! +25', '#bae6fd');
              } else if (prevFreeze < 60 && enemy.freezeAmount >= 60) {
                enemy.freezeStage = 'FROZEN';
                eng.score += 50;
                addFloatingText(eng, screenX, screenY - 35, 'FROZEN! +50', '#38bdf8');
              }

              if (prevFreeze < 100 && enemy.freezeAmount >= 100) {
                enemy.freezeStage = 'STATUE';
                enemy.statueTimer = 0.72; // Brief dramatic pause as a crystal statue before SHATTER!
                eng.score += 100;
                eng.frozenCount++;
                if (enemy.config.category === 'DINO') eng.dinosFrozenRun++;
                if (enemy.config.category === 'DRAGON') eng.dragonsFrozenRun++;
                audioManager.playFullFreeze();
                addFloatingText(
                  eng,
                  screenX,
                  screenY - 45,
                  'PERFECT FREEZE! +100',
                  '#fef08a',
                  'PERFECT'
                );
              }
              break;
            }
          }
        });

        // Update Enemies & Movement Patterns
        for (let i = eng.enemies.length - 1; i >= 0; i--) {
          const enemy = eng.enemies[i];
          if (enemy.hitFlash > 0) enemy.hitFlash = Math.max(0, enemy.hitFlash - rawDt);

          if (enemy.freezeStage === 'STATUE') {
            enemy.statueTimer -= rawDt;
            if (enemy.statueTimer <= 0) {
              shatterEnemy(eng, enemy);
              eng.enemies.splice(i, 1);
            }
            continue;
          }

          if (enemy.freezeStage === 'SHATTERED') {
            eng.enemies.splice(i, 1);
            continue;
          }

          // Slow down enemy movement proportionally as they get more frozen!
          const chillSlowdown = Math.max(0.22, 1 - (enemy.freezeAmount / 100) * 0.75);
          const effDt = dt * chillSlowdown;

          enemy.walkCycle += effDt * 4.2;
          enemy.phaseTimer += effDt;

          // Movement Pattern Logic
          if (enemy.pattern === 'WALKING' || enemy.pattern === 'SWARMING') {
            enemy.z += enemy.vz * effDt;
            enemy.x += Math.sin(enemy.phaseTimer * 1.8) * 0.14 * effDt;
          } else if (enemy.pattern === 'ZIG_ZAG') {
            enemy.z += enemy.vz * effDt * 0.92;
            enemy.x += enemy.vx * effDt * 1.35;
            if (enemy.x > 0.82 || enemy.x < -0.82) enemy.vx *= -1;
          } else if (enemy.pattern === 'JUMPING') {
            enemy.z += enemy.vz * effDt;
            enemy.jumpPhase += effDt * 4.5;
            enemy.yOffset = Math.max(0, Math.sin(enemy.jumpPhase) * 58);
          } else if (enemy.pattern === 'DODGING') {
            enemy.z += enemy.vz * effDt * 0.95;
            enemy.x += enemy.vx * effDt * 1.6;
            if (enemy.x > 0.85 || enemy.x < -0.85) enemy.vx *= -1;
          } else if (enemy.pattern === 'FLYING') {
            enemy.z += enemy.vz * effDt * 0.9;
            enemy.x += Math.sin(enemy.phaseTimer * 2.2) * 0.42 * effDt;
            enemy.yOffset = Math.sin(enemy.phaseTimer * 3) * 26;
          } else if (enemy.pattern === 'DIVING') {
            const diveBoost = Math.sin(enemy.phaseTimer * 2.5) > 0.4 ? 1.65 : 0.75;
            enemy.z += enemy.vz * effDt * diveBoost;
            enemy.x += Math.cos(enemy.phaseTimer * 2) * 0.35 * effDt;
          } else if (enemy.pattern === 'BOSS_PHASE') {
            // Boss moves back and forth across mid-arena and periodically summons cute minions
            if (enemy.z < 0.56) {
              enemy.z += enemy.vz * effDt * 1.1;
            } else {
              enemy.z = 0.56 + Math.sin(enemy.phaseTimer * 1.2) * 0.12;
            }
            enemy.x = Math.sin(enemy.phaseTimer * 1.15) * 0.65;
            enemy.yOffset = Math.cos(enemy.phaseTimer * 2.3) * 22;

            // Boss spawns a helper minion every ~6.5 seconds if fewer than 4 enemies
            if (enemy.phaseTimer > 6.5 && eng.enemies.length < 4) {
              enemy.phaseTimer = 0;
              const minionType = level.enemyPool[0];
              spawnEnemyFromType(eng, minionType, 0.25);
            }
          }

          enemy.x = Math.max(-0.88, Math.min(0.88, enemy.x));

          // Check if enemy reached the bottom cannon shield (Non-violent playful bump!)
          if (enemy.z >= 0.95) {
            audioManager.playFunnyBump();
            eng.combo = 0; // Reset combo streak on bump
            eng.shield = Math.max(0, eng.shield - 16);
            if (!saveRef.current.settings.reducedMotion) {
              eng.screenShake = 12;
            }
            const { screenX, screenY } = projectEnemyToScreen(enemy, eng.width, eng.height);
            addFloatingText(
              eng,
              screenX,
              screenY - 30,
              'BOING! SHIELD -16%',
              '#fb7185',
              'COMBO',
              'PLAYFUL BUMP!'
            );
            eng.enemies.splice(i, 1);

            if (eng.shield <= 0) {
              finishLevel(eng, false);
              return;
            }
          }
        }

        // Offer Super Freeze when the arena gets crowded or the boss closes in
        eng.crowdOfferCooldown = Math.max(0, eng.crowdOfferCooldown - rawDt);
        if (canOfferSuperFreeze(eng)) {
          const bossIsClose = eng.enemies.some(
            (e) => e.config.category === 'BOSS' && isMoving(e) && e.z >= 0.45
          );
          const isCrowded = eng.enemies.filter(isMoving).length >= CROWD_SIZE;
          if (bossIsClose && !eng.bossOffered) {
            eng.bossOffered = true;
            eng.crowdOfferCooldown = CROWD_OFFER_COOLDOWN;
            eng.isFiring = false;
            offerRef.current('BOSS');
          } else if (isCrowded && eng.crowdOfferCooldown === 0) {
            eng.crowdOfferCooldown = CROWD_OFFER_COOLDOWN;
            eng.isFiring = false;
            offerRef.current('CROWD');
          }
        }

        // Update Particles
        eng.particles.forEach((p) => {
          if (!p.active) return;
          p.life += rawDt;
          if (p.life >= p.maxLife) {
            p.active = false;
            return;
          }
          p.vy += p.gravity * rawDt;
          p.x += p.vx * rawDt;
          p.y += p.vy * rawDt;
          p.rotation += p.vRot * rawDt;
          p.alpha = 1 - p.life / p.maxLife;
        });

        // Update Floating Score Popups
        for (let i = eng.floatingTexts.length - 1; i >= 0; i--) {
          const ft = eng.floatingTexts[i];
          ft.life += rawDt;
          ft.y += ft.vy * rawDt;
          if (ft.life >= ft.maxLife) {
            eng.floatingTexts.splice(i, 1);
          }
        }

        // Update Screen Shake, Flash & Shockwave Ring
        if (eng.screenShake > 0) eng.screenShake = Math.max(0, eng.screenShake - rawDt * 38);
        if (eng.screenFlash > 0) eng.screenFlash = Math.max(0, eng.screenFlash - rawDt * 2.2);
        if (eng.shockwaveAlpha > 0) {
          eng.shockwaveRadius += rawDt * 1350;
          eng.shockwaveAlpha = Math.max(0, eng.shockwaveAlpha - rawDt * 1.25);
        }
      }

      // ================= RENDERING =================
      ctx.save();
      if (eng.screenShake > 0 && !saveRef.current.settings.reducedMotion) {
        ctx.translate(
          (Math.random() - 0.5) * eng.screenShake,
          (Math.random() - 0.5) * eng.screenShake
        );
      }

      // 1. 2.5D Parallax World Background
      drawWorldBackground(
        ctx,
        eng.width,
        eng.height,
        level,
        eng.time,
        eng.aimX / Math.max(1, eng.width)
      );

      // 2. Super Freeze / Ice Bomb Expanding Shockwave Ring
      if (eng.shockwaveAlpha > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(103, 232, 249, ${eng.shockwaveAlpha})`;
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.arc(eng.width * 0.5, eng.height * 0.6, eng.shockwaveRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Sort Enemies by Depth (z ascending so closer enemies render in front)
      const sortedEnemies = [...eng.enemies].sort((a, b) => a.z - b.z);
      sortedEnemies.forEach((enemy) => {
        drawEnemyCharacter(ctx, enemy, eng.width, eng.height, eng.time);
      });

      // 4. Collectible Power-Up Orbs
      eng.powerUps.forEach((pu) => {
        drawPowerUpOrb(ctx, pu, eng.width, eng.height, eng.time);
      });

      // 5. Magical Water & Ice Projectiles
      eng.projectiles.forEach((proj) => {
        if (!proj.active) return;
        ctx.save();
        ctx.translate(proj.x, proj.y);

        // Glowing aura
        const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, proj.size * 1.9);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, proj.color);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, proj.size * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Core water droplet / crystal
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, proj.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 6. Particles (Ice Cubes, Shards, Bubbles, Snow, Sparkles)
      eng.particles.forEach((p) => {
        if (!p.active) return;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'ICE_CUBE') {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(-p.size / 2, -p.size / 2, p.size, p.size, 3);
          ctx.fill();
          ctx.stroke();
        } else if (p.shape === 'SHARD') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.6, p.size * 0.7);
          ctx.lineTo(-p.size * 0.6, p.size * 0.7);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'SPARKLE') {
          ctx.beginPath();
          for (let s = 0; s < 4; s++) {
            ctx.lineTo(Math.cos((s * Math.PI) / 2) * p.size, Math.sin((s * Math.PI) / 2) * p.size);
            ctx.lineTo(
              Math.cos((s * Math.PI) / 2 + Math.PI / 4) * (p.size * 0.35),
              Math.sin((s * Math.PI) / 2 + Math.PI / 4) * (p.size * 0.35)
            );
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // 7. Bottom Futuristic Water/Ice Cannon (Always visible & anchored at bottom)
      const cannonDef = CANNONS[saveRef.current.selectedCannon];
      const cannonLvl = saveRef.current.cannonLevels[cannonDef.id] || 1;
      drawWaterIceCannon(
        ctx,
        eng.width,
        eng.height,
        eng.aimX,
        eng.aimY,
        cannonDef,
        cannonLvl,
        eng.isFiring,
        eng.recoil,
        eng.time,
        saveRef.current.settings.showTrajectory
      );

      // 8. Floating Score Popups
      eng.floatingTexts.forEach((ft) => {
        const progress = ft.life / ft.maxLife;
        const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;
        const popScale =
          ft.scale * (progress < 0.15 ? 0.7 + (progress / 0.15) * 0.45 : 1.0);

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(ft.x, ft.y);
        ctx.scale(popScale, popScale);
        ctx.textAlign = 'center';

        ctx.font = `900 24px 'Outfit', sans-serif`;
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#0f172a';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);

        if (ft.subText) {
          ctx.font = `800 13px 'Plus Jakarta Sans', sans-serif`;
          ctx.lineWidth = 4;
          ctx.strokeText(ft.subText, 0, 20);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(ft.subText, 0, 20);
        }
        ctx.restore();
      });

      // 9. Aim Crosshair / Reticle
      drawAimReticle(
        ctx,
        eng.aimX,
        eng.aimY,
        eng.isFiring,
        cannonDef.glowColor,
        eng.time
      );

      // 10. Full-Screen Arctic Flash Overlay
      if (eng.screenFlash > 0 && !saveRef.current.settings.reducedMotion) {
        ctx.fillStyle = `rgba(186, 230, 253, ${eng.screenFlash * 0.45})`;
        ctx.fillRect(0, 0, eng.width, eng.height);
      }

      ctx.restore();

      // Sync HUD state throttled (~12 times/sec) so React UI stays ultra-fast
      hudSyncTimer += rawDt;
      if (hudSyncTimer >= 0.08) {
        hudSyncTimer = 0;
        const bossEnemy = eng.enemies.find((e) => e.config.category === 'BOSS');
        const accuracy =
          eng.shotsFired > 0
            ? Math.min(100, Math.round((eng.shotsHit / eng.shotsFired) * 100))
            : 100;

        onHudUpdate({
          score: eng.score,
          wave: eng.wave,
          totalWaves: level.waves,
          isBossWave: eng.wave === level.waves,
          bossName: bossEnemy ? level.bossName : undefined,
          bossFreezePct: bossEnemy ? Math.round(bossEnemy.freezeAmount) : undefined,
          shield: Math.round(eng.shield),
          canSuperFreeze: canOfferSuperFreeze(eng),
          combo: eng.combo,
          multiplier:
            getMultiplier(eng.combo) * (eng.buffs.scoreMultiplier > 0 ? 2 : 1),
          accuracy,
          crystalsEarnedThisRun: eng.crystalsEarnedRun,
          activeBuffs: { ...eng.buffs },
          waveBannerText: eng.waveBannerText,
        });
      }
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      if (resizeObs) resizeObs.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [level]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full block cursor-crosshair touch-none"
    />
  );
};
