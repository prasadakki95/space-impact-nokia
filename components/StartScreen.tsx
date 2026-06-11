'use client';

import type { GamePhase } from '@/lib/game/entities';

interface StartScreenProps {
  phase: GamePhase;
  score: number;
  highScore: number;
  level: number;
  scale: number;
}

export default function StartScreen({ phase, score, highScore, level, scale }: StartScreenProps) {
  if (phase === 'playing') return null;

  const bodySize = 8 * scale;
  const headerSize = 12 * scale;

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center text-center text-nokia-lcd"
      style={{ fontSize: bodySize, gap: 14 * scale }}
    >
      {phase === 'title' && (
        <>
          <h1 className="text-nokia-lcd-bright" style={{ fontSize: headerSize * 1.5, letterSpacing: 2 * scale }}>
            SPACE IMPACT
          </h1>
          <p className="blink">PRESS SPACE TO START</p>
          <p className="text-nokia-lcd-dim" style={{ fontSize: bodySize * 0.75 }}>
            HI-SCORE {String(highScore).padStart(5, '0')}
          </p>
        </>
      )}

      {phase === 'paused' && (
        <>
          <h2 className="text-nokia-lcd-bright" style={{ fontSize: headerSize }}>
            PAUSED
          </h2>
          <p style={{ fontSize: bodySize * 0.75 }}>PRESS P TO RESUME</p>
        </>
      )}

      {phase === 'levelClear' && (
        <h2 className="blink text-nokia-lcd-bright" style={{ fontSize: headerSize }}>
          LEVEL {String(level).padStart(2, '0')} CLEAR
        </h2>
      )}

      {phase === 'gameOver' && (
        <>
          <h2 className="text-nokia-lcd-bright" style={{ fontSize: headerSize }}>
            GAME OVER
          </h2>
          <p>SCORE {String(score).padStart(5, '0')}</p>
          <p className="text-nokia-lcd-dim" style={{ fontSize: bodySize * 0.75 }}>
            HI-SCORE {String(highScore).padStart(5, '0')}
          </p>
          <p className="blink">PRESS SPACE TO RETRY</p>
        </>
      )}
    </div>
  );
}
