export type PackageColor = 'red' | 'blue' | 'yellow' | 'green';

export type SpecialType = 'none' | 'priority' | 'fragile' | 'mystery' | 'bonus';

export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type DifficultyPhase = 1 | 2 | 3 | 4;

export type MistakeReason = 'WRONG_BIN' | 'MISSED' | 'FRAGILE_DROPPED';

export interface PackageCategoryMeta {
  id: PackageColor;
  label: string;
  shortLabel: string;
  keyBind: string;
  keyCode: string;
  color: number;
  lightColor: number;
  darkColor: number;
  cssColor: string;
  cssLight: string;
  symbol: 'circle' | 'diamond' | 'triangle' | 'square';
}

export const PACKAGE_COLORS: readonly PackageColor[] = ['red', 'blue', 'yellow', 'green'] as const;

export const PACKAGE_META: Record<PackageColor, PackageCategoryMeta> = {
  red: {
    id: 'red',
    label: 'EXPRESS',
    shortLabel: 'EXP',
    keyBind: '1',
    keyCode: 'Digit1',
    color: 0xef4444,
    lightColor: 0xfca5a5,
    darkColor: 0x991b1b,
    cssColor: '#ef4444',
    cssLight: '#fca5a5',
    symbol: 'circle',
  },
  blue: {
    id: 'blue',
    label: 'AIR FREIGHT',
    shortLabel: 'AIR',
    keyBind: '2',
    keyCode: 'Digit2',
    color: 0x3b82f6,
    lightColor: 0x93c5fd,
    darkColor: 0x1e40af,
    cssColor: '#3b82f6',
    cssLight: '#93c5fd',
    symbol: 'diamond',
  },
  yellow: {
    id: 'yellow',
    label: 'STANDARD',
    shortLabel: 'STD',
    keyBind: '3',
    keyCode: 'Digit3',
    color: 0xeab308,
    lightColor: 0xfef08a,
    darkColor: 0xa16207,
    cssColor: '#eab308',
    cssLight: '#fef08a',
    symbol: 'triangle',
  },
  green: {
    id: 'green',
    label: 'ECO POST',
    shortLabel: 'ECO',
    keyBind: '4',
    keyCode: 'Digit4',
    color: 0x10b981,
    lightColor: 0x6ee7b7,
    darkColor: 0x065f46,
    cssColor: '#10b981',
    cssLight: '#6ee7b7',
    symbol: 'square',
  },
};

export const PALETTE = {
  bgDeep: 0x0b1020,
  bgMid: 0x111a30,
  bgPanel: 0x16213c,
  bgPanelAlt: 0x1e2b4b,
  borderSubtle: 0x2c3f66,
  borderBright: 0x47639a,
  beltBody: 0x1b2232,
  beltRib: 0x2c364d,
  beltRail: 0x3a4a6b,
  beltRailHighlight: 0x6479a3,
  amber: 0xf59e0b,
  amberLight: 0xfcd34d,
  amberDark: 0xb45309,
  cyan: 0x06b6d4,
  purple: 0xa855f7,
  danger: 0xf43f5e,
  success: 0x22c55e,
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
} as const;

export const GAME_CONSTANTS = {
  GAME_ID: 'GAME-001',
  GAME_TITLE: 'PARCEL PANIC',
  GAME_SUBTITLE: 'NIGHT SHIFT',
  STORAGE_KEY: 'parcel_panic_night_shift_v1',
  MAX_MISTAKES: 5,
  BASE_SORT_POINTS: 100,
  PRIORITY_BONUS_MULTIPLIER: 2.0,
  PRIORITY_FAST_THRESHOLD: 0.55, // progress <= 0.55 on belt counts as fast
  BONUS_POINTS: 150,
  BONUS_HEAL_COMBO: 3,
  WRONG_PENALTY_POINTS: 0, // score never drops harshly; mistakes end the run
  COMBO_STEP: 3,
  MAX_COMBO_MULTIPLIER: 5,
  RULE_SHIFT_DURATION_MS: 6500,
  MIN_SPAWN_INTERVAL_MS: 580,
  MAX_ACTIVE_PACKAGES: 18,
  SORT_ZONE_START: 0.42, // fraction along belt length (0 = spawn, 1 = drop off)
  SORT_ZONE_END: 0.96,
  FONT_FAMILY: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  MONO_FAMILY: "'SF Mono', 'Fira Code', 'Consolas', monospace",
} as const;

export interface PhaseConfig {
  phase: DifficultyPhase;
  name: string;
  minSorted: number;
  maxSorted: number;
  beltSpeedFraction: number; // fraction of belt length per second
  spawnIntervalMs: number;
  availableColors: readonly PackageColor[];
  specialChance: number;
  specialWeights: Record<Exclude<SpecialType, 'none'>, number>;
  accentColor: number;
}

export const PHASE_CONFIGS: readonly PhaseConfig[] = [
  {
    phase: 1,
    name: 'TRAINING',
    minSorted: 0,
    maxSorted: 7,
    beltSpeedFraction: 0.145,
    spawnIntervalMs: 2200,
    availableColors: ['red', 'blue'],
    specialChance: 0,
    specialWeights: { priority: 0, fragile: 0, mystery: 0, bonus: 0 },
    accentColor: 0x22c55e,
  },
  {
    phase: 2,
    name: 'NORMAL OPS',
    minSorted: 8,
    maxSorted: 21,
    beltSpeedFraction: 0.195,
    spawnIntervalMs: 1650,
    availableColors: ['red', 'blue', 'yellow', 'green'],
    specialChance: 0.08,
    specialWeights: { priority: 1, fragile: 0, mystery: 0, bonus: 0.5 },
    accentColor: 0x3b82f6,
  },
  {
    phase: 3,
    name: 'HIGH PRESSURE',
    minSorted: 22,
    maxSorted: 41,
    beltSpeedFraction: 0.25,
    spawnIntervalMs: 1220,
    availableColors: ['red', 'blue', 'yellow', 'green'],
    specialChance: 0.22,
    specialWeights: { priority: 1.2, fragile: 1.0, mystery: 0.5, bonus: 0.6 },
    accentColor: 0xf59e0b,
  },
  {
    phase: 4,
    name: 'NIGHT SHIFT CHAOS',
    minSorted: 42,
    maxSorted: Number.POSITIVE_INFINITY,
    beltSpeedFraction: 0.315,
    spawnIntervalMs: 920,
    availableColors: ['red', 'blue', 'yellow', 'green'],
    specialChance: 0.32,
    specialWeights: { priority: 1.2, fragile: 1.1, mystery: 0.7, bonus: 0.6 },
    accentColor: 0xef4444,
  },
] as const;

export const SCENES = {
  BOOT: 'BootScene',
  PRELOAD: 'PreloadScene',
  MENU: 'MenuScene',
  GAME: 'GameScene',
  PAUSE: 'PauseScene',
  GAME_OVER: 'GameOverScene',
} as const;

export const STATE_TRANSITIONS: Record<GameState, readonly GameState[]> = {
  MENU: ['PLAYING', 'MENU'],
  PLAYING: ['PAUSED', 'GAME_OVER', 'MENU', 'PLAYING'],
  PAUSED: ['PLAYING', 'MENU', 'PAUSED'],
  GAME_OVER: ['PLAYING', 'MENU', 'GAME_OVER'],
};

export function canTransitionState(from: GameState, to: GameState): boolean {
  return STATE_TRANSITIONS[from].includes(to);
}
