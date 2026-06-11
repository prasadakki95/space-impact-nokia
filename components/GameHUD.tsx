'use client';

import { HUD_HEIGHT } from '@/lib/game/constants';
import type { PowerUpType } from '@/lib/game/entities';

interface GameHUDProps {
  score: number;
  lives: number;
  level: number;
  muted: boolean;
  powers: PowerUpType[];
  scale: number;
}

const POWER_GLYPHS: Record<PowerUpType, string> = {
  double: '||',
  shield: 'O',
  speed: '>>',
  bomb: '*',
};

export default function GameHUD({ score, lives, level, muted, powers, scale }: GameHUDProps) {
  return (
    <div
      className="absolute left-0 top-0 flex w-full items-center justify-between text-nokia-lcd"
      style={{
        height: HUD_HEIGHT * scale,
        fontSize: 8 * scale,
        padding: `0 ${6 * scale}px`,
        lineHeight: 1,
      }}
    >
      <span>SCORE:{String(score).padStart(5, '0')}</span>
      <span className="flex items-center" style={{ gap: 3 * scale }}>
        {Array.from({ length: 3 }).map((_, i) => (
          <span key={i} className={i < lives ? 'text-nokia-lcd-bright' : 'opacity-20'}>
            &#9654;
          </span>
        ))}
        {powers.length > 0 && (
          <span className="text-nokia-lcd-dim" style={{ marginLeft: 4 * scale }}>
            {powers.map((p) => POWER_GLYPHS[p]).join(' ')}
          </span>
        )}
      </span>
      <span>
        {muted ? 'MUTE ' : ''}LEVEL:{String(level).padStart(2, '0')}
      </span>
    </div>
  );
}
