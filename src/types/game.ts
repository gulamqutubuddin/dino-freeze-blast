export type GameScreen =
  | 'MAIN_MENU'
  | 'LEVEL_SELECT'
  | 'CANNON_SHOP'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER';

export type WorldTheme =
  | 'DINO_VALLEY'
  | 'FROZEN_MOUNTAIN'
  | 'DRAGON_KINGDOM'
  | 'LAVA_ISLAND'
  | 'CRYSTAL_CAVE';

export type EnemyCategory = 'DINO' | 'DRAGON' | 'BOSS';

export type EnemyType =
  // Dinosaurs
  | 'BABY_RAPTOR'
  | 'SPEEDY_RAPTOR'
  | 'TRICERATOPS'
  | 'STEGOSAURUS'
  | 'ANKYLOSAURUS'
  | 'TREX'
  | 'MEGA_DINO'
  // Dragons
  | 'BABY_DRAGON'
  | 'FLYING_DRAGON'
  | 'ICE_DRAGON'
  | 'RAINBOW_DRAGON'
  | 'FIRE_DRAGON'
  | 'CRYSTAL_DRAGON'
  // Bosses
  | 'BOSS_DRAGON';

export type MovementPattern =
  | 'WALKING'
  | 'ZIG_ZAG'
  | 'JUMPING'
  | 'DODGING'
  | 'FLYING'
  | 'DIVING'
  | 'SWARMING'
  | 'BOSS_PHASE';

export type FreezeStage =
  | 'NORMAL'      // 0 - 24%
  | 'CHILLED'     // 25 - 59%
  | 'FROZEN'      // 60 - 99%
  | 'STATUE'      // 100% Frozen translucent ice statue waiting to shatter
  | 'SHATTERED';  // Shattered!

export type PowerUpType =
  | 'MEGA_FREEZE'
  | 'WATER_STORM'
  | 'RAPID_FREEZE'
  | 'SHIELD'
  | 'SCORE_MULTIPLIER'
  | 'CRYSTAL_BONUS'
  | 'ICE_BOMB';

export type CannonId =
  | 'WATER_CANNON'
  | 'ICE_CANNON'
  | 'RAINBOW_CANNON'
  | 'CRYSTAL_CANNON'
  | 'DRAGON_CANNON';

export interface CannonDefinition {
  id: CannonId;
  name: string;
  subtitle: string;
  description: string;
  unlockVideos: number; // videos to watch before the cannon unlocks
  upgradeVideos: [number, number]; // videos for level 2 and level 3
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  streamColor: string;
  freezePowerBase: number;
  fireRateBase: number; // shots per second
  spreadCount: number;
}

export interface LevelDefinition {
  id: number;
  title: string;
  subtitle: string;
  theme: WorldTheme;
  worldCategory: 'DINO' | 'DRAGON' | 'MIXED';
  waves: number;
  bossName: string;
  bossSubtitle: string;
  skyTop: string;
  skyBottom: string;
  groundColor: string;
  accentColor: string;
  enemyPool: EnemyType[];
  difficultyMultiplier: number;
}

export interface EnemyConfig {
  type: EnemyType;
  name: string;
  category: EnemyCategory;
  baseFreezeRequired: number; // e.g., 100 for standard, 800 for boss
  speed: number;
  baseRadius: number;
  scoreValue: number;
  crystalReward: number;
  primaryColor: string;
  bellyColor: string;
  accentColor: string;
  isFlying: boolean;
  defaultPattern: MovementPattern;
}

export interface ActiveEnemy {
  id: string;
  type: EnemyType;
  config: EnemyConfig;
  // 2.5D coordinates: x in [-1, 1] normalized arena width, z in [0.15, 1.0] depth (0.15 = horizon, 1.0 = cannon front)
  x: number;
  yOffset: number; // height above ground (for jumping / flying)
  z: number;
  vx: number;
  vz: number;
  pattern: MovementPattern;
  phaseTimer: number;
  jumpPhase: number;
  freezeAmount: number; // 0 to 100
  freezeStage: FreezeStage;
  statueTimer: number; // countdown from 100% freeze to dramatic SHATTER
  hitFlash: number;
  facing: number; // -1 or 1
  walkCycle: number;
  bossPhase?: number;
  weakPointAngle?: number;
   bumpedCannon?: boolean;
}

export interface Projectile {
  active: boolean;
  x: number; // screen space
  y: number;
  vx: number;
  vy: number;
  targetZ: number;
  size: number;
  color: string;
  glowColor: string;
  freezePower: number;
  isIceCrystal: boolean;
  life: number;
  maxLife: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  rotation: number;
  vRot: number;
  shape: 'CIRCLE' | 'ICE_CUBE' | 'SHARD' | 'SPARKLE' | 'SNOW' | 'RING' | 'BUBBLE';
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  vy: number;
  text: string;
  subText?: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
  kind: 'NORMAL' | 'COMBO' | 'PERFECT' | 'BOSS' | 'POWERUP';
}

export interface ActivePowerUp {
  id: string;
  type: PowerUpType;
  x: number; // screen normalized [0.15, 0.85]
  y: number; // screen normalized [0.25, 0.68]
  bobPhase: number;
  life: number;
  maxLife: number;
  freezeProgress: number; // shoot it briefly to collect or tap directly!
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardCrystals: number;
  statKey: keyof PlayerStats;
}

export interface PlayerStats {
  dinosFrozen: number;
  dragonsFrozen: number;
  maxComboReached: number;
  bossesDefeated: number;
  totalCrystalsEarned: number;
  totalShatters: number;
  superFreezesUsed: number;
  levelsCompleted: number;
}

export interface SaveData {
  highScore: number;
  levelScores: Record<number, number>;
  levelStars: Record<number, number>;
  unlockedLevels: number;
  crystals: number;
  selectedCannon: CannonId;
  unlockedCannons: CannonId[];
  cannonLevels: Record<CannonId, number>; // 1, 2, or 3
  cannonVideos: Partial<Record<CannonId, number>>; // videos watched towards the next unlock or upgrade
  claimedAchievements: string[];
  stats: PlayerStats;
  settings: {
    soundEnabled: boolean;
    musicEnabled: boolean;
    reducedMotion: boolean;
    showTrajectory: boolean;
    hasSeenControls: boolean;
  };
}

export interface LevelResultSummary {
  levelId: number;
  victory: boolean;
  score: number;
  maxCombo: number;
  accuracy: number;
  frozenCount: number;
  shatteredCount: number;
  starsEarned: number;
  crystalsEarned: number;
  newAchievements: Achievement[];
}
