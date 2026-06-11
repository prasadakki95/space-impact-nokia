'use client';

import { useEffect, useRef } from 'react';
import { FIXED_TIMESTEP } from '@/lib/game/constants';

/**
 * Fixed-timestep game loop driven by requestAnimationFrame.
 * `update` runs at a deterministic 60Hz; `render` runs once per display frame.
 */
export function useGameLoop(update: () => void, render: () => void): void {
  const updateRef = useRef(update);
  const renderRef = useRef(render);
  updateRef.current = update;
  renderRef.current = render;

  useEffect(() => {
    let rafId = 0;
    let lastTimestamp = performance.now();
    let accumulator = 0;

    const loop = (timestamp: number) => {
      const delta = Math.min(timestamp - lastTimestamp, 250); // avoid spiral of death
      lastTimestamp = timestamp;
      accumulator += delta;

      while (accumulator >= FIXED_TIMESTEP) {
        updateRef.current();
        accumulator -= FIXED_TIMESTEP;
      }

      renderRef.current();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);
}
