import {
  BULLET,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  ENEMY_CONFIG,
  EXPLOSION,
  HUD_HEIGHT,
  LEVEL_CLEAR_FRAMES,
  MAX_SPEED_MULTIPLIER,
  PLAYER,
  POWERUP,
  SHAKE,
  SPEED_MULTIPLIER_STEP,
  STARS,
  WAVE,
} from './constants';
import { aabb, sameBand, shrinkRect } from './collision';
import { getLevelDef } from './spawner';
import type {
  BulletEntity,
  EnemyEntity,
  EnemyType,
  GameState,
  PowerUpEntity,
  PowerUpType,
  StarEntity,
} from './entities';
import type { SoundName } from './sound';

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  fire: boolean;
}

export function createInput(): InputState {
  return { up: false, down: false, left: false, right: false, fire: false };
}

type PlaySound = (name: SoundName) => void;

function createStars(): StarEntity[] {
  const stars: StarEntity[] = [];
  for (const layer of STARS.LAYERS) {
    for (let i = 0; i < layer.count; i++) {
      stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: HUD_HEIGHT + Math.random() * (CANVAS_HEIGHT - HUD_HEIGHT),
        size: layer.size,
        speed: layer.speed,
      });
    }
  }
  return stars;
}

export function createInitialState(highScore = 0): GameState {
  return {
    phase: 'title',
    score: 0,
    highScore,
    lives: PLAYER.LIVES,
    level: 1,
    player: {
      x: 24,
      y: (CANVAS_HEIGHT + HUD_HEIGHT) / 2 - PLAYER.HEIGHT / 2,
      width: PLAYER.WIDTH,
      height: PLAYER.HEIGHT,
      fireCooldown: 0,
      invincibleFrames: 0,
    },
    enemies: [],
    playerBullets: [],
    enemyBullets: [],
    powerUps: [],
    activePowerUps: [],
    stars: createStars(),
    particles: [],
    frame: 0,
    speedMultiplier: 1,
    waveIndex: 0,
    waveTimer: 0,
    pendingSpawns: [],
    bossSpawned: false,
    levelClearTimer: 0,
    shakeFrames: 0,
    shakeMagnitude: 0,
    muted: false,
    nextEnemyId: 1,
  };
}

export function startGame(state: GameState): void {
  const { highScore, muted, stars } = state;
  const fresh = createInitialState(highScore);
  Object.assign(state, fresh, { phase: 'playing', muted, stars });
  loadWave(state);
}

export function togglePause(state: GameState): void {
  if (state.phase === 'playing') state.phase = 'paused';
  else if (state.phase === 'paused') state.phase = 'playing';
}

function speedFor(level: number): number {
  return Math.min(1 + (level - 1) * SPEED_MULTIPLIER_STEP, MAX_SPEED_MULTIPLIER);
}

function loadWave(state: GameState): void {
  const def = getLevelDef(state.level);
  const wave = def.waves[state.waveIndex];
  if (!wave) return;
  state.pendingSpawns = wave.map((e) => ({ type: e.type, y: e.y, framesLeft: e.delay }));
  state.waveTimer = 0;
}

function spawnEnemy(state: GameState, type: EnemyType, y: number): void {
  const cfg = ENEMY_CONFIG[type];
  let hp = cfg.hp;
  let hasShieldPhase = false;
  if (type === 'boss') {
    const def = getLevelDef(state.level);
    hp = def.boss.hp;
    hasShieldPhase = def.boss.shieldPhase;
  }
  state.enemies.push({
    id: state.nextEnemyId++,
    type,
    x: CANVAS_WIDTH + 8,
    y: Math.min(y, CANVAS_HEIGHT - cfg.height - 4),
    width: cfg.width,
    height: cfg.height,
    hp,
    maxHp: hp,
    points: cfg.points,
    baseY: y,
    spawnFrame: state.frame,
    fireCooldown: cfg.fireInterval,
    phase: 1,
    shielded: false,
    shieldTimer: 0,
    hasShieldPhase,
    vy: 0,
  });
}

function spawnBoss(state: GameState, playSound: PlaySound): void {
  const cfg = ENEMY_CONFIG.boss;
  spawnEnemy(state, 'boss', (CANVAS_HEIGHT + HUD_HEIGHT) / 2 - cfg.height / 2);
  state.bossSpawned = true;
  playSound('bossAppear');
}

function spawnExplosion(state: GameState, cx: number, cy: number, large: boolean): void {
  const count = large ? EXPLOSION.LARGE_PARTICLES : EXPLOSION.SMALL_PARTICLES;
  const size = large ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = 1 + Math.random() * 1.5;
    state.particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: EXPLOSION.LIFESPAN,
      maxLife: EXPLOSION.LIFESPAN,
      size,
    });
  }
}

function maybeDropPowerUp(state: GameState, enemy: EnemyEntity): void {
  if (enemy.type === 'boss') return;
  if (Math.random() > POWERUP.DROP_CHANCE) return;
  const types: PowerUpType[] = ['double', 'shield', 'speed', 'bomb'];
  const type = types[Math.floor(Math.random() * types.length)];
  state.powerUps.push({
    type,
    x: enemy.x + enemy.width / 2 - POWERUP.SIZE / 2,
    y: enemy.y + enemy.height / 2 - POWERUP.SIZE / 2,
    width: POWERUP.SIZE,
    height: POWERUP.SIZE,
  });
}

function hasPower(state: GameState, type: PowerUpType): boolean {
  return state.activePowerUps.some((p) => p.type === type);
}

function grantPower(state: GameState, type: PowerUpType, frames: number): void {
  const existing = state.activePowerUps.find((p) => p.type === type);
  if (existing) existing.framesLeft = frames;
  else state.activePowerUps.push({ type, framesLeft: frames });
}

function applyPowerUp(state: GameState, type: PowerUpType, playSound: PlaySound): void {
  playSound('powerUp');
  switch (type) {
    case 'double':
      grantPower(state, 'double', POWERUP.DOUBLE_FRAMES);
      break;
    case 'shield':
      grantPower(state, 'shield', -1);
      break;
    case 'speed':
      grantPower(state, 'speed', POWERUP.SPEED_FRAMES);
      break;
    case 'bomb':
      for (const b of state.enemyBullets) {
        spawnExplosion(state, b.x, b.y, false);
      }
      state.enemyBullets = [];
      break;
  }
}

function firePlayerBullet(state: GameState, playSound: PlaySound): void {
  const p = state.player;
  const makeBullet = (offsetY: number): BulletEntity => ({
    x: p.x + p.width,
    y: p.y + p.height / 2 - BULLET.PLAYER_HEIGHT / 2 + offsetY,
    width: BULLET.PLAYER_WIDTH,
    height: BULLET.PLAYER_HEIGHT,
    vx: BULLET.PLAYER_SPEED,
    vy: 0,
    friendly: true,
  });
  if (hasPower(state, 'double')) {
    state.playerBullets.push(makeBullet(-4), makeBullet(4));
  } else {
    state.playerBullets.push(makeBullet(0));
  }
  p.fireCooldown = PLAYER.FIRE_COOLDOWN;
  playSound('shoot');
}

function fireEnemyBullet(state: GameState, enemy: EnemyEntity, angleDeg: number): void {
  const rad = (angleDeg * Math.PI) / 180;
  state.enemyBullets.push({
    x: enemy.x - BULLET.ENEMY_SIZE,
    y: enemy.y + enemy.height / 2 - BULLET.ENEMY_SIZE / 2,
    width: BULLET.ENEMY_SIZE,
    height: BULLET.ENEMY_SIZE,
    vx: -BULLET.ENEMY_SPEED * Math.cos(rad),
    vy: BULLET.ENEMY_SPEED * Math.sin(rad),
    friendly: false,
  });
}

function updatePlayer(state: GameState, input: InputState, playSound: PlaySound): void {
  const p = state.player;
  const speed = PLAYER.SPEED * (hasPower(state, 'speed') ? PLAYER.SPEED_BOOST_FACTOR : 1);
  if (input.up) p.y -= speed;
  if (input.down) p.y += speed;
  if (input.left) p.x -= speed;
  if (input.right) p.x += speed;
  p.x = Math.max(4, Math.min(PLAYER.BOUND_RIGHT - p.width, p.x));
  p.y = Math.max(HUD_HEIGHT + 2, Math.min(CANVAS_HEIGHT - p.height - 2, p.y));

  if (p.fireCooldown > 0) p.fireCooldown--;
  if (p.invincibleFrames > 0) p.invincibleFrames--;
  if (input.fire && p.fireCooldown <= 0) {
    firePlayerBullet(state, playSound);
  }
}

function updateBullets(state: GameState): void {
  state.playerBullets = state.playerBullets.filter((b) => {
    b.x += b.vx;
    return b.x < CANVAS_WIDTH + 8;
  });
  state.enemyBullets = state.enemyBullets.filter((b) => {
    b.x += b.vx;
    b.y += b.vy;
    return b.x > -8 && b.y > HUD_HEIGHT - 8 && b.y < CANVAS_HEIGHT + 8;
  });
}

function updateBoss(state: GameState, boss: EnemyEntity): void {
  const mult = state.speedMultiplier;
  if (boss.phase === 1) {
    boss.x -= ENEMY_CONFIG.boss.speed * mult;
    if (boss.x <= CANVAS_WIDTH - boss.width - 16) {
      boss.phase = 2;
      boss.vy = 1 * mult;
    }
    return;
  }

  boss.y += boss.vy;
  if (boss.y <= HUD_HEIGHT + 4 || boss.y >= CANVAS_HEIGHT - boss.height - 4) {
    boss.vy = -boss.vy;
    boss.y = Math.max(HUD_HEIGHT + 4, Math.min(CANVAS_HEIGHT - boss.height - 4, boss.y));
  }

  // shield phase: cycles between vulnerable and shielded
  if (boss.hasShieldPhase) {
    boss.shieldTimer++;
    const cycle = boss.shieldTimer % 330;
    boss.shielded = cycle >= 240;
  }

  // enraged below half HP: faster movement and fire rate
  const enraged = boss.hp <= boss.maxHp / 2;
  const fireInterval = enraged ? 50 : ENEMY_CONFIG.boss.fireInterval;
  if (enraged && Math.abs(boss.vy) < 1.8 * mult) {
    boss.vy = Math.sign(boss.vy || 1) * 1.8 * mult;
  }

  boss.fireCooldown--;
  if (boss.fireCooldown <= 0) {
    fireEnemyBullet(state, boss, -15);
    fireEnemyBullet(state, boss, 0);
    fireEnemyBullet(state, boss, 15);
    boss.fireCooldown = fireInterval;
  }
}

function updateEnemies(state: GameState): void {
  const mult = state.speedMultiplier;
  state.enemies = state.enemies.filter((e) => {
    const cfg = ENEMY_CONFIG[e.type];
    switch (e.type) {
      case 'scout':
        e.x -= cfg.speed * mult;
        break;
      case 'fighter': {
        e.x -= cfg.speed * mult;
        const t = (state.frame - e.spawnFrame) * 0.05;
        e.y = e.baseY + Math.sin(t) * 30;
        e.y = Math.max(HUD_HEIGHT + 2, Math.min(CANVAS_HEIGHT - e.height - 2, e.y));
        break;
      }
      case 'cruiser':
        e.x -= cfg.speed * mult;
        if (e.x < CANVAS_WIDTH - e.width) {
          e.fireCooldown--;
          if (e.fireCooldown <= 0) {
            fireEnemyBullet(state, e, 0);
            e.fireCooldown = cfg.fireInterval;
          }
        }
        break;
      case 'boss':
        updateBoss(state, e);
        break;
    }
    return e.x > -e.width - 8;
  });
}

function updateSpawner(state: GameState, playSound: PlaySound): void {
  const def = getLevelDef(state.level);

  // release pending spawns
  for (const s of state.pendingSpawns) {
    s.framesLeft--;
    if (s.framesLeft <= 0) spawnEnemy(state, s.type, s.y);
  }
  state.pendingSpawns = state.pendingSpawns.filter((s) => s.framesLeft > 0);

  if (state.bossSpawned) return;
  state.waveTimer++;

  const waveDone = state.pendingSpawns.length === 0;
  const screenClear = state.enemies.length === 0;
  if (waveDone && (screenClear || state.waveTimer >= WAVE.TIMEOUT_FRAMES)) {
    state.waveIndex++;
    if (state.waveIndex < def.waves.length) {
      loadWave(state);
    } else if (screenClear) {
      spawnBoss(state, playSound);
    }
  }
}

function updatePowerUps(state: GameState): void {
  state.powerUps = state.powerUps.filter((p) => {
    p.x -= POWERUP.SPEED;
    return p.x > -p.width;
  });
  state.activePowerUps = state.activePowerUps.filter((p) => {
    if (p.framesLeft < 0) return true;
    p.framesLeft--;
    return p.framesLeft > 0;
  });
}

function updateParticles(state: GameState): void {
  state.particles = state.particles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    return p.life > 0;
  });
}

function updateStars(state: GameState): void {
  for (const s of state.stars) {
    s.x -= s.speed;
    if (s.x < 0) {
      s.x = CANVAS_WIDTH;
      s.y = HUD_HEIGHT + Math.random() * (CANVAS_HEIGHT - HUD_HEIGHT);
    }
  }
}

function hitPlayer(state: GameState, playSound: PlaySound): void {
  const p = state.player;
  if (p.invincibleFrames > 0) return;

  const shieldIdx = state.activePowerUps.findIndex((a) => a.type === 'shield');
  if (shieldIdx >= 0) {
    state.activePowerUps.splice(shieldIdx, 1);
    p.invincibleFrames = 30;
    playSound('enemyHit');
    return;
  }

  state.lives--;
  p.invincibleFrames = PLAYER.INVINCIBLE_FRAMES;
  state.shakeFrames = SHAKE.PLAYER_HIT_FRAMES;
  state.shakeMagnitude = SHAKE.PLAYER_HIT_MAGNITUDE;
  spawnExplosion(state, p.x + p.width / 2, p.y + p.height / 2, false);
  playSound('playerHit');

  if (state.lives <= 0) {
    state.phase = 'gameOver';
    if (state.score > state.highScore) state.highScore = state.score;
    playSound('gameOver');
  }
}

function killEnemy(state: GameState, enemy: EnemyEntity, awardPoints: boolean, playSound: PlaySound): void {
  state.enemies = state.enemies.filter((e) => e.id !== enemy.id);
  const large = enemy.type === 'cruiser' || enemy.type === 'boss';
  spawnExplosion(state, enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, large);
  if (awardPoints) {
    state.score += enemy.points;
    if (state.score > state.highScore) state.highScore = state.score;
  }
  maybeDropPowerUp(state, enemy);
  playSound('enemyHit');

  if (enemy.type === 'boss') {
    state.shakeFrames = SHAKE.BOSS_DEATH_FRAMES;
    state.shakeMagnitude = SHAKE.BOSS_DEATH_MAGNITUDE;
    state.phase = 'levelClear';
    state.levelClearTimer = LEVEL_CLEAR_FRAMES;
    state.enemyBullets = [];
    playSound('levelClear');
  }
}

function handleCollisions(state: GameState, playSound: PlaySound): void {
  // player bullets vs enemies
  state.playerBullets = state.playerBullets.filter((b) => {
    for (const e of state.enemies) {
      if (!sameBand(b, e)) continue;
      if (!aabb(b, e)) continue;
      if (e.type === 'boss' && (e.shielded || e.phase === 1)) return false;
      e.hp--;
      if (e.hp <= 0) {
        killEnemy(state, e, true, playSound);
      } else {
        playSound('enemyHit');
      }
      return false;
    }
    return true;
  });

  if (state.phase !== 'playing') return;

  const playerBox = shrinkRect(state.player, PLAYER.HITBOX_SCALE);

  // enemy bullets vs player
  if (state.player.invincibleFrames <= 0) {
    const hitIdx = state.enemyBullets.findIndex((b) => sameBand(b, playerBox) && aabb(b, playerBox));
    if (hitIdx >= 0) {
      state.enemyBullets.splice(hitIdx, 1);
      hitPlayer(state, playSound);
    }
  }

  // enemies vs player
  if (state.player.invincibleFrames <= 0 && state.phase === 'playing') {
    const collided = state.enemies.find((e) => sameBand(e, playerBox) && aabb(e, playerBox));
    if (collided) {
      if (collided.type !== 'boss') {
        killEnemy(state, collided, false, playSound);
      }
      hitPlayer(state, playSound);
    }
  }

  // player vs power-ups
  state.powerUps = state.powerUps.filter((p) => {
    if (aabb(p, state.player)) {
      applyPowerUp(state, p.type, playSound);
      return false;
    }
    return true;
  });
}

function advanceLevel(state: GameState): void {
  state.level++;
  state.speedMultiplier = speedFor(state.level);
  state.waveIndex = 0;
  state.bossSpawned = false;
  state.enemies = [];
  state.playerBullets = [];
  state.enemyBullets = [];
  state.powerUps = [];
  state.particles = [];
  state.phase = 'playing';
  loadWave(state);
}

export function updateGame(state: GameState, input: InputState, playSound: PlaySound): void {
  state.frame++;
  updateStars(state);
  updateParticles(state);

  if (state.shakeFrames > 0) state.shakeFrames--;

  if (state.phase === 'levelClear') {
    state.levelClearTimer--;
    if (state.levelClearTimer <= 0) advanceLevel(state);
    return;
  }

  if (state.phase !== 'playing') return;

  updatePlayer(state, input, playSound);
  updateBullets(state);
  updateSpawner(state, playSound);
  updateEnemies(state);
  updatePowerUps(state);
  handleCollisions(state, playSound);
}
