export type GamePhase = 'title' | 'playing' | 'paused' | 'levelClear' | 'gameOver';

export type EnemyType = 'scout' | 'fighter' | 'cruiser' | 'boss';

export type PowerUpType = 'double' | 'shield' | 'speed' | 'bomb';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlayerEntity extends Rect {
  fireCooldown: number;
  invincibleFrames: number;
}

export interface EnemyEntity extends Rect {
  id: number;
  type: EnemyType;
  hp: number;
  maxHp: number;
  points: number;
  baseY: number;
  spawnFrame: number;
  fireCooldown: number;
  /** Boss only: 1 = entering, 2 = fighting */
  phase: number;
  shielded: boolean;
  shieldTimer: number;
  hasShieldPhase: boolean;
  vy: number;
}

export interface BulletEntity extends Rect {
  vx: number;
  vy: number;
  friendly: boolean;
}

export interface PowerUpEntity extends Rect {
  type: PowerUpType;
}

export interface ActivePowerUp {
  type: PowerUpType;
  /** -1 means persistent until consumed (shield) */
  framesLeft: number;
}

export interface StarEntity {
  x: number;
  y: number;
  size: number;
  speed: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export interface PendingSpawn {
  type: EnemyType;
  y: number;
  framesLeft: number;
}

export interface GameState {
  phase: GamePhase;
  score: number;
  highScore: number;
  lives: number;
  level: number;
  player: PlayerEntity;
  enemies: EnemyEntity[];
  playerBullets: BulletEntity[];
  enemyBullets: BulletEntity[];
  powerUps: PowerUpEntity[];
  activePowerUps: ActivePowerUp[];
  stars: StarEntity[];
  particles: Particle[];
  frame: number;
  speedMultiplier: number;
  /** wave/spawn bookkeeping */
  waveIndex: number;
  waveTimer: number;
  pendingSpawns: PendingSpawn[];
  bossSpawned: boolean;
  levelClearTimer: number;
  /** screen shake */
  shakeFrames: number;
  shakeMagnitude: number;
  muted: boolean;
  nextEnemyId: number;
}
