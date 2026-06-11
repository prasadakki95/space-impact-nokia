import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS, HUD_HEIGHT } from './constants';
import type { EnemyEntity, GameState, PowerUpEntity } from './entities';

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function drawPlayer(ctx: CanvasRenderingContext2D, state: GameState): void {
  const p = state.player;
  // blink while invincible
  if (p.invincibleFrames > 0 && Math.floor(state.frame / 4) % 2 === 0) return;

  const x = Math.round(p.x);
  const y = Math.round(p.y);
  ctx.fillStyle = COLORS.lcd;
  // rear wings
  px(ctx, x, y, 4, 2);
  px(ctx, x, y + 8, 4, 2);
  px(ctx, x + 1, y + 2, 2, 1);
  px(ctx, x + 1, y + 7, 2, 1);
  // hull
  px(ctx, x, y + 3, 9, 4);
  // nose taper
  ctx.fillStyle = COLORS.bright;
  px(ctx, x + 9, y + 4, 4, 2);
  px(ctx, x + 13, y + 4, 3, 2);

  // shield ring
  if (state.activePowerUps.some((a) => a.type === 'shield')) {
    ctx.strokeStyle = COLORS.bright;
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 3.5, y - 3.5, p.width + 7, p.height + 7);
  }
}

function drawScout(ctx: CanvasRenderingContext2D, e: EnemyEntity): void {
  const x = Math.round(e.x);
  const y = Math.round(e.y);
  ctx.fillStyle = COLORS.lcd;
  // 10x8 diamond
  ctx.beginPath();
  ctx.moveTo(x, y + 4);
  ctx.lineTo(x + 5, y);
  ctx.lineTo(x + 10, y + 4);
  ctx.lineTo(x + 5, y + 8);
  ctx.closePath();
  ctx.fill();
}

function drawFighter(ctx: CanvasRenderingContext2D, e: EnemyEntity): void {
  const x = Math.round(e.x);
  const y = Math.round(e.y);
  ctx.fillStyle = COLORS.lcd;
  // 14x10 hexagon
  ctx.beginPath();
  ctx.moveTo(x, y + 5);
  ctx.lineTo(x + 4, y);
  ctx.lineTo(x + 10, y);
  ctx.lineTo(x + 14, y + 5);
  ctx.lineTo(x + 10, y + 10);
  ctx.lineTo(x + 4, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.bg;
  px(ctx, x + 6, y + 4, 2, 2);
}

function drawCruiser(ctx: CanvasRenderingContext2D, e: EnemyEntity): void {
  const x = Math.round(e.x);
  const y = Math.round(e.y);
  ctx.fillStyle = COLORS.lcd;
  // 20x14 hull with protrusions
  px(ctx, x + 2, y + 3, 16, 8);
  px(ctx, x, y + 5, 2, 4); // front cannon block
  px(ctx, x + 18, y + 1, 2, 12); // rear fin
  px(ctx, x + 6, y, 8, 3); // top turret
  px(ctx, x + 6, y + 11, 8, 3); // bottom turret
  ctx.fillStyle = COLORS.bg;
  px(ctx, x + 8, y + 6, 3, 2);
  ctx.fillStyle = COLORS.dim;
  px(ctx, x + 14, y + 5, 2, 4);
}

function drawBoss(ctx: CanvasRenderingContext2D, e: EnemyEntity, frame: number): void {
  const x = Math.round(e.x);
  const y = Math.round(e.y);
  // shielded boss flickers bright
  const shieldFlash = e.shielded && Math.floor(frame / 3) % 2 === 0;
  ctx.fillStyle = shieldFlash ? COLORS.bright : COLORS.lcd;

  // 40x30 complex hull
  px(ctx, x + 8, y + 6, 28, 18); // main body
  px(ctx, x, y + 12, 8, 6); // nose cannon
  px(ctx, x + 36, y, 4, 30); // rear plate
  px(ctx, x + 12, y, 16, 6); // top pod
  px(ctx, x + 12, y + 24, 16, 6); // bottom pod
  px(ctx, x + 4, y + 4, 4, 4); // top claw
  px(ctx, x + 4, y + 22, 4, 4); // bottom claw

  ctx.fillStyle = COLORS.bg;
  px(ctx, x + 14, y + 10, 4, 4); // eye
  px(ctx, x + 14, y + 16, 4, 4);
  px(ctx, x + 24, y + 12, 6, 6); // core
  ctx.fillStyle = shieldFlash ? COLORS.lcd : COLORS.dim;
  px(ctx, x + 26, y + 14, 2, 2);

  if (e.shielded) {
    ctx.strokeStyle = COLORS.bright;
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 3.5, y - 3.5, e.width + 7, e.height + 7);
  }
}

function drawBossHpBar(ctx: CanvasRenderingContext2D, boss: EnemyEntity): void {
  const barWidth = 120;
  const x = CANVAS_WIDTH - barWidth - 8;
  const y = HUD_HEIGHT + 4;
  ctx.strokeStyle = COLORS.lcd;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, barWidth, 6);
  ctx.fillStyle = COLORS.bright;
  const fill = Math.max(0, (boss.hp / boss.maxHp) * (barWidth - 2));
  ctx.fillRect(x + 1, y + 1, Math.round(fill), 5);
}

function drawPowerUp(ctx: CanvasRenderingContext2D, p: PowerUpEntity): void {
  const x = Math.round(p.x);
  const y = Math.round(p.y);
  ctx.strokeStyle = COLORS.lcd;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, 11, 11);
  ctx.fillStyle = COLORS.bright;
  switch (p.type) {
    case 'double': // ||
      px(ctx, x + 4, y + 3, 1, 6);
      px(ctx, x + 7, y + 3, 1, 6);
      break;
    case 'shield': // O
      px(ctx, x + 4, y + 3, 4, 1);
      px(ctx, x + 4, y + 8, 4, 1);
      px(ctx, x + 3, y + 4, 1, 4);
      px(ctx, x + 8, y + 4, 1, 4);
      break;
    case 'speed': // >>
      px(ctx, x + 3, y + 3, 1, 1);
      px(ctx, x + 4, y + 4, 1, 1);
      px(ctx, x + 5, y + 5, 1, 2);
      px(ctx, x + 4, y + 7, 1, 1);
      px(ctx, x + 3, y + 8, 1, 1);
      px(ctx, x + 6, y + 3, 1, 1);
      px(ctx, x + 7, y + 4, 1, 1);
      px(ctx, x + 8, y + 5, 1, 2);
      px(ctx, x + 7, y + 7, 1, 1);
      px(ctx, x + 6, y + 8, 1, 1);
      break;
    case 'bomb': // *
      px(ctx, x + 5, y + 3, 2, 6);
      px(ctx, x + 3, y + 5, 6, 2);
      px(ctx, x + 4, y + 4, 1, 1);
      px(ctx, x + 7, y + 4, 1, 1);
      px(ctx, x + 4, y + 7, 1, 1);
      px(ctx, x + 7, y + 7, 1, 1);
      break;
  }
}

function drawScanlines(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let y = 0; y < CANVAS_HEIGHT; y += 3) {
    ctx.fillRect(0, y, CANVAS_WIDTH, 1);
  }
}

export function render(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.imageSmoothingEnabled = false;

  // 1. background
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.save();
  if (state.shakeFrames > 0) {
    const m = state.shakeMagnitude;
    ctx.translate(
      Math.round((Math.random() - 0.5) * 2 * m),
      Math.round((Math.random() - 0.5) * 2 * m),
    );
  }

  // 2. stars (parallax)
  for (const s of state.stars) {
    ctx.fillStyle = s.speed > 1.2 ? COLORS.lcd : COLORS.dim;
    ctx.globalAlpha = s.speed > 1.2 ? 0.9 : 0.5;
    px(ctx, s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  if (state.phase !== 'title') {
    // 4. power-up pickups
    for (const p of state.powerUps) drawPowerUp(ctx, p);

    // 5. enemy bullets (4x4 diamonds)
    ctx.fillStyle = COLORS.dim;
    for (const b of state.enemyBullets) {
      const bx = Math.round(b.x);
      const by = Math.round(b.y);
      px(ctx, bx + 1, by, 2, 1);
      px(ctx, bx, by + 1, 4, 2);
      px(ctx, bx + 1, by + 3, 2, 1);
    }

    // 6. enemies
    for (const e of state.enemies) {
      switch (e.type) {
        case 'scout':
          drawScout(ctx, e);
          break;
        case 'fighter':
          drawFighter(ctx, e);
          break;
        case 'cruiser':
          drawCruiser(ctx, e);
          break;
        case 'boss':
          drawBoss(ctx, e, state.frame);
          break;
      }
    }

    // 7. player bullets
    ctx.fillStyle = COLORS.bright;
    for (const b of state.playerBullets) {
      px(ctx, b.x, b.y, b.width, b.height);
    }

    // 8. player ship
    if (state.phase !== 'gameOver') drawPlayer(ctx, state);
  }

  // 9. explosions
  for (const p of state.particles) {
    ctx.globalAlpha = p.life / p.maxLife;
    ctx.fillStyle = COLORS.bright;
    px(ctx, p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // boss HP bar (drawn unshaken-adjacent, but inside shake for impact feel)
  const boss = state.enemies.find((e) => e.type === 'boss' && e.phase === 2);
  if (boss) drawBossHpBar(ctx, boss);

  ctx.restore();

  // HUD separator line (HUD text itself is a DOM overlay)
  ctx.fillStyle = COLORS.lcd;
  ctx.fillRect(0, HUD_HEIGHT - 1, CANVAS_WIDTH, 1);

  // 3/10. scanline overlay on top of everything
  drawScanlines(ctx);
}
