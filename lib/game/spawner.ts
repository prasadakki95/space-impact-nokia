import { CANVAS_HEIGHT, HUD_HEIGHT } from './constants';
import type { EnemyType } from './entities';

export interface SpawnEntry {
  type: EnemyType;
  y: number;
  /** frames after the wave begins before this enemy appears */
  delay: number;
}

export interface BossDef {
  hp: number;
  shieldPhase: boolean;
}

export interface LevelDef {
  waves: SpawnEntry[][];
  boss: BossDef;
}

const PLAY_TOP = HUD_HEIGHT + 12;
const PLAY_BOTTOM = CANVAS_HEIGHT - 24;
const PLAY_MID = (PLAY_TOP + PLAY_BOTTOM) / 2;

function clampY(y: number): number {
  return Math.max(PLAY_TOP, Math.min(PLAY_BOTTOM, y));
}

/** Evenly spaced column of enemies entering one after another. */
function line(type: EnemyType, count: number, y: number, gap: number): SpawnEntry[] {
  const entries: SpawnEntry[] = [];
  for (let i = 0; i < count; i++) {
    entries.push({ type, y: clampY(y), delay: i * gap });
  }
  return entries;
}

/** V-formation: the tip enters first, pairs fan out behind it. */
function vShape(type: EnemyType, pairs: number, centerY: number, spreadY: number, gap: number): SpawnEntry[] {
  const entries: SpawnEntry[] = [{ type, y: clampY(centerY), delay: 0 }];
  for (let i = 1; i <= pairs; i++) {
    entries.push({ type, y: clampY(centerY - i * spreadY), delay: i * gap });
    entries.push({ type, y: clampY(centerY + i * spreadY), delay: i * gap });
  }
  return entries;
}

/** Diamond: one front, two middle, one back. */
function diamond(type: EnemyType, centerY: number, spreadY: number, gap: number): SpawnEntry[] {
  return [
    { type, y: clampY(centerY), delay: 0 },
    { type, y: clampY(centerY - spreadY), delay: gap },
    { type, y: clampY(centerY + spreadY), delay: gap },
    { type, y: clampY(centerY), delay: gap * 2 },
  ];
}

/** Random scatter of mixed enemy types. */
function randomWave(types: EnemyType[], count: number, gap: number): SpawnEntry[] {
  const entries: SpawnEntry[] = [];
  for (let i = 0; i < count; i++) {
    entries.push({
      type: types[Math.floor(Math.random() * types.length)],
      y: clampY(PLAY_TOP + Math.random() * (PLAY_BOTTOM - PLAY_TOP)),
      delay: i * gap + Math.floor(Math.random() * gap),
    });
  }
  return entries;
}

const LEVEL_TIERS: LevelDef[] = [
  // Tier 1 — scouts only, small cruiser boss
  {
    waves: [
      line('scout', 4, PLAY_MID - 40, 30),
      line('scout', 4, PLAY_MID + 40, 30),
      diamond('scout', PLAY_MID, 50, 25),
    ],
    boss: { hp: 12, shieldPhase: false },
  },
  // Tier 2 — scouts + fighters in V-formation, medium cruiser boss
  {
    waves: [
      line('scout', 5, PLAY_MID - 50, 25),
      vShape('fighter', 2, PLAY_MID, 45, 20),
      [...line('scout', 3, PLAY_MID + 55, 30), ...vShape('fighter', 2, PLAY_MID - 30, 40, 20)],
    ],
    boss: { hp: 20, shieldPhase: false },
  },
  // Tier 3 — everything, dense waves, boss with shield phase
  {
    waves: [
      [...line('scout', 4, PLAY_MID - 60, 20), ...line('scout', 4, PLAY_MID + 60, 20)],
      [...vShape('fighter', 2, PLAY_MID, 50, 18), ...line('cruiser', 1, PLAY_MID, 0)],
      randomWave(['scout', 'fighter', 'cruiser'], 8, 22),
    ],
    boss: { hp: 30, shieldPhase: true },
  },
];

/** Levels repeat the three tiers forever; speed scaling happens in the engine. */
export function getLevelDef(level: number): LevelDef {
  return LEVEL_TIERS[(level - 1) % LEVEL_TIERS.length];
}
