'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import { createInput, type InputState } from '@/lib/game/engine';

const KEY_MAP: Record<string, keyof InputState> = {
  arrowup: 'up',
  w: 'up',
  arrowdown: 'down',
  s: 'down',
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
  ' ': 'fire',
};

const PREVENT_DEFAULT = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ']);

/**
 * Tracks held movement/fire keys in a ref (no re-renders) and reports
 * one-shot action key presses (space / p / m) through the callback.
 */
export function useKeyboard(
  onAction?: (key: string) => void,
): MutableRefObject<InputState> {
  const inputRef = useRef<InputState>(createInput());
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (PREVENT_DEFAULT.has(key)) e.preventDefault();
      const mapped = KEY_MAP[key];
      if (mapped) inputRef.current[mapped] = true;
      if (!e.repeat && (key === ' ' || key === 'p' || key === 'm')) {
        onActionRef.current?.(key);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const mapped = KEY_MAP[e.key.toLowerCase()];
      if (mapped) inputRef.current[mapped] = false;
    };

    const handleBlur = () => {
      inputRef.current = createInput();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  return inputRef;
}
