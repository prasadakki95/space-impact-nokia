import type { EnemyType } from './entities';

export const CANVAS_WIDTH = 480;
export const CANVAS_HEIGHT = 320;
export const HUD_HEIGHT = 20;
export const MAX_SCALE = 3;

export const FIXED_TIMESTEP = 1000 / 60;

export const COLORS = {
  bg: '#0a0a0a',
  lcd: '#c8d9a0',
  bright: '#e8f5b0',
  dim: '#a0b878',
} as const;

export const PLAYER = {
  WIDTH: 16,
  HEIGHT: 10,
  SPEED: 2.5,
  SPEED_BOOST_FACTOR: 1.5,
  /** 250ms at 60fps */
  FIRE_COOLDOWN: 15,
  /** ship may only roam the left 40% of the screen */
  BOUND_RIGHT: CANVAS_WIDTH * 0.4,
  /** 2 seconds of i-frames after a hit */
  INVINCIBLE_FRAMES: 120,
  LIVES: 3,
  /** forgiving hitbox, like the original */
  HITBOX_SCALE: 0.8,
} as const;

export const BULLET = {
  PLAYER_WIDTH: 6,
  PLAYER_HEIGHT: 2,
  PLAYER_SPEED: 8,
  ENEMY_SIZE: 4,
  ENEMY_SPEED: 4,
} as const;

interface EnemyConfig {
  width: number;
  height: number;
  hp: number;
  points: number;
  speed: number;
  fireInterval: number; // frames between shots, 0 = never fires
}

export const ENEMY_CONFIG: Record<EnemyType, EnemyConfig> = {
  scout: { width: 10, height: 8, hp: 1, points: 100, speed: 1.6, fireInterval: 0 },
  fighter: { width: 14, height: 10, hp: 2, points: 250, speed: 1.2, fireInterval: 0 },
  cruiser: { width: 20, height: 14, hp: 4, points: 500, speed: 0.6, fireInterval: 140 },
  boss: { width: 40, height: 30, hp: 20, points: 5000, speed: 0.8, fireInterval: 90 },
};

export const POWERUP = {
  SIZE: 12,
  SPEED: 1,
  DROP_CHANCE: 0.12,
  DOUBLE_FRAMES: 900, // 15s
  SPEED_FRAMES: 600, // 10s
} as const;

export const WAVE = {
  /** force next wave after 8s even if enemies remain */
  TIMEOUT_FRAMES: 480,
} as const;

export const LEVEL_CLEAR_FRAMES = 90; // 1.5s

export const MAX_SPEED_MULTIPLIER = 2.5;
export const SPEED_MULTIPLIER_STEP = 0.25;

export const STARS = {
  LAYERS: [
    { count: 20, size: 1, speed: 0.5 },
    { count: 15, size: 1, speed: 1.0 },
    { count: 8, size: 2, speed: 1.8 },
  ],
} as const;

export const EXPLOSION = {
  SMALL_PARTICLES: 8,
  LARGE_PARTICLES: 16,
  LIFESPAN: 20,
} as const;

export const SHAKE = {
  PLAYER_HIT_FRAMES: 8,
  PLAYER_HIT_MAGNITUDE: 3,
  BOSS_DEATH_FRAMES: 15,
  BOSS_DEATH_MAGNITUDE: 5,
} as const;

export const HIGH_SCORE_KEY = 'spaceImpact_highScore';
