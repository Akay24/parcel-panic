import {
  DifficultyPhase,
  GAME_CONSTANTS,
  PHASE_CONFIGS,
  PhaseConfig,
} from '../config/constants';
import { lerp } from '../utils/helpers';

export class DifficultySystem {
  private currentPhase: DifficultyPhase = 1;

  public reset(): void {
    this.currentPhase = 1;
  }

  public getPhaseConfig(sortedCount: number): PhaseConfig {
    for (const cfg of PHASE_CONFIGS) {
      if (sortedCount >= cfg.minSorted && sortedCount <= cfg.maxSorted) {
        return cfg;
      }
    }
    return PHASE_CONFIGS[PHASE_CONFIGS.length - 1];
  }

  public update(sortedCount: number): { config: PhaseConfig; phaseChanged: boolean } {
    const config = this.getPhaseConfig(sortedCount);
    const phaseChanged = config.phase !== this.currentPhase;
    this.currentPhase = config.phase;
    return { config, phaseChanged };
  }

  public getCurrentPhase(): DifficultyPhase {
    return this.currentPhase;
  }

  /** Smoothly ramped conveyor speed (fraction of belt length per second). */
  public getBeltSpeedFraction(sortedCount: number): number {
    const cfg = this.getPhaseConfig(sortedCount);
    if (cfg.phase === 4) {
      const extra = Math.min(0.11, (sortedCount - cfg.minSorted) * 0.0022);
      return cfg.beltSpeedFraction + extra;
    }
    const span = Math.max(1, cfg.maxSorted - cfg.minSorted + 1);
    const t = (sortedCount - cfg.minSorted) / span;
    const nextCfg = PHASE_CONFIGS[Math.min(PHASE_CONFIGS.length - 1, cfg.phase)];
    return lerp(cfg.beltSpeedFraction, nextCfg.beltSpeedFraction, t * 0.65);
  }

  /** Smoothly ramped spawn interval in ms. */
  public getSpawnIntervalMs(sortedCount: number): number {
    const cfg = this.getPhaseConfig(sortedCount);
    if (cfg.phase === 4) {
      const reduced = Math.max(
        GAME_CONSTANTS.MIN_SPAWN_INTERVAL_MS,
        cfg.spawnIntervalMs - (sortedCount - cfg.minSorted) * 8
      );
      return reduced;
    }
    const span = Math.max(1, cfg.maxSorted - cfg.minSorted + 1);
    const t = (sortedCount - cfg.minSorted) / span;
    const nextCfg = PHASE_CONFIGS[Math.min(PHASE_CONFIGS.length - 1, cfg.phase)];
    return Math.round(lerp(cfg.spawnIntervalMs, nextCfg.spawnIntervalMs, t * 0.6));
  }
}
