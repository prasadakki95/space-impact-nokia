import type { Rect } from './entities';

/** Axis-aligned bounding box overlap test. */
export function aabb(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/** Returns a rect shrunk towards its center by the given factor (0..1). */
export function shrinkRect(r: Rect, factor: number): Rect {
  const w = r.width * factor;
  const h = r.height * factor;
  return {
    x: r.x + (r.width - w) / 2,
    y: r.y + (r.height - h) / 2,
    width: w,
    height: h,
  };
}

/**
 * Broad-phase: only bother with the narrow AABB test when the two rects
 * occupy the same horizontal band of the screen.
 */
export function sameBand(a: Rect, b: Rect, slack = 4): boolean {
  return a.y < b.y + b.height + slack && a.y + a.height + slack > b.y;
}
