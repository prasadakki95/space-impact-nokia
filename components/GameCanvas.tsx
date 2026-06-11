'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  HIGH_SCORE_KEY,
  MAX_SCALE,
} from '@/lib/game/constants';
import {
  createInitialState,
  startGame,
  togglePause,
  updateGame,
  type InputState,
} from '@/lib/game/engine';
import { render } from '@/lib/game/renderer';
import { sound } from '@/lib/game/sound';
import type { GamePhase, GameState, PowerUpType } from '@/lib/game/entities';
import { useGameLoop } from '@/lib/hooks/useGameLoop';
import { useKeyboard } from '@/lib/hooks/useKeyboard';
import GameHUD from './GameHUD';
import StartScreen from './StartScreen';

interface HudState {
  phase: GamePhase;
  score: number;
  highScore: number;
  lives: number;
  level: number;
  muted: boolean;
  powers: PowerUpType[];
}

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(createInitialState());
  const [hud, setHud] = useState<HudState>({
    phase: 'title',
    score: 0,
    highScore: 0,
    lives: 3,
    level: 1,
    muted: false,
    powers: [],
  });
  const [scale, setScale] = useState(1.5);

  // ---- one-shot action keys (space / p / m) ----
  const handleAction = useCallback((key: string) => {
    const state = stateRef.current;
    if (key === ' ') {
      if (state.phase === 'title' || state.phase === 'gameOver') {
        startGame(state);
      }
    } else if (key === 'p') {
      togglePause(state);
    } else if (key === 'm') {
      state.muted = !state.muted;
      sound.muted = state.muted;
    }
  }, []);

  const inputRef = useKeyboard(handleAction);

  // ---- high score persistence ----
  useEffect(() => {
    const saved = Number(localStorage.getItem(HIGH_SCORE_KEY) ?? 0);
    if (!Number.isNaN(saved) && saved > 0) {
      stateRef.current.highScore = saved;
      setHud((h) => ({ ...h, highScore: saved }));
    }
  }, []);

  useEffect(() => {
    if (hud.highScore > 0) {
      localStorage.setItem(HIGH_SCORE_KEY, String(hud.highScore));
    }
  }, [hud.highScore]);

  // ---- responsive scaling ----
  useEffect(() => {
    const rescale = () => {
      const scaleX = (window.innerWidth - 56) / CANVAS_WIDTH;
      const scaleY = (window.innerHeight - 190) / CANVAS_HEIGHT;
      setScale(Math.max(0.75, Math.min(scaleX, scaleY, MAX_SCALE)));
    };
    rescale();
    window.addEventListener('resize', rescale);
    return () => window.removeEventListener('resize', rescale);
  }, []);

  // ---- game loop ----
  const update = useCallback(() => {
    updateGame(stateRef.current, inputRef.current, (name) => sound.play(name));
  }, [inputRef]);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    const state = stateRef.current;
    if (ctx) render(ctx, state);

    // sync HUD react state only when something visible changed
    const powers = state.activePowerUps.map((p) => p.type);
    setHud((prev) =>
      prev.phase === state.phase &&
      prev.score === state.score &&
      prev.highScore === state.highScore &&
      prev.lives === state.lives &&
      prev.level === state.level &&
      prev.muted === state.muted &&
      prev.powers.join() === powers.join()
        ? prev
        : {
            phase: state.phase,
            score: state.score,
            highScore: state.highScore,
            lives: state.lives,
            level: state.level,
            muted: state.muted,
            powers,
          },
    );
  }, []);

  useGameLoop(update, draw);

  // ---- touch controls helpers ----
  const press = (key: keyof InputState, down: boolean) => {
    inputRef.current[key] = down;
  };

  const touchBtn = (key: keyof InputState, label: string, extraClass = '') => (
    <button
      type="button"
      aria-label={key}
      className={`flex select-none items-center justify-center rounded-md border border-[#3a3a55] bg-[#23233a] text-nokia-lcd active:bg-[#3a3a55] ${extraClass}`}
      style={{ touchAction: 'none', fontSize: 14 }}
      onPointerDown={(e) => {
        e.preventDefault();
        press(key, true);
        if (key === 'fire') {
          const s = stateRef.current;
          if (s.phase === 'title' || s.phase === 'gameOver') startGame(s);
        }
      }}
      onPointerUp={() => press(key, false)}
      onPointerLeave={() => press(key, false)}
      onPointerCancel={() => press(key, false)}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col items-center">
      {/* Nokia 3310 shell */}
      <div className="rounded-[28px] bg-nokia-shell p-5 shadow-[0_12px_40px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="rounded-xl bg-nokia-bezel p-3 shadow-[inset_0_2px_8px_rgba(0,0,0,0.9)]">
          {/* screen */}
          <div
            className="relative overflow-hidden"
            style={{ width: CANVAS_WIDTH * scale, height: CANVAS_HEIGHT * scale }}
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              style={{ width: CANVAS_WIDTH * scale, height: CANVAS_HEIGHT * scale }}
            />
            <GameHUD
              score={hud.score}
              lives={hud.lives}
              level={hud.level}
              muted={hud.muted}
              powers={hud.powers}
              scale={scale}
            />
            <StartScreen
              phase={hud.phase}
              score={hud.score}
              highScore={hud.highScore}
              level={hud.level}
              scale={scale}
            />
          </div>
        </div>

        {/* shell branding */}
        <div className="mt-3 text-center">
          <span className="text-[13px] font-bold tracking-[0.35em] text-[#b8bcc8]" style={{ fontFamily: 'Arial, sans-serif' }}>
            NOKIA
          </span>
        </div>
        <p className="mt-1 text-center text-[7px] leading-relaxed text-[#5a5a78]">
          ARROWS/WASD MOVE &middot; SPACE FIRE &middot; P PAUSE &middot; M MUTE
        </p>
      </div>

      {/* touch controls (visible on coarse-pointer devices only) */}
      <div className="touch-controls mt-4 w-full max-w-md items-center justify-between px-6">
        <div
          className="grid"
          style={{ gridTemplateColumns: 'repeat(3, 44px)', gridTemplateRows: 'repeat(3, 44px)', gap: 4 }}
        >
          <div />
          {touchBtn('up', '\u25B2')}
          <div />
          {touchBtn('left', '\u25C0')}
          <div />
          {touchBtn('right', '\u25B6')}
          <div />
          {touchBtn('down', '\u25BC')}
          <div />
        </div>
        {touchBtn('fire', 'FIRE', 'h-[72px] w-[72px] rounded-full text-[10px]')}
      </div>
    </div>
  );
}
