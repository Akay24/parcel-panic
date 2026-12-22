import { PackageColor, PhaseConfig, SpecialType } from '../config/constants';
import { pickWeighted, randomItem } from '../utils/helpers';

export interface SpawnSpec {
  id: number;
  color: PackageColor;
  specialType: SpecialType;
  tapsRequired: number;
}

export class PackageSpawner {
  private nextId = 1;
  private elapsedMs = 0;
  private lastColor: PackageColor | null = null;
  private sameColorRun = 0;

  public reset(initialDelayMs = 450): void {
    this.nextId = 1;
    this.elapsedMs = -initialDelayMs;
    this.lastColor = null;
    this.sameColorRun = 0;
  }

  public tick(
    deltaMs: number,
    intervalMs: number,
    phaseConfig: PhaseConfig,
    activeCount: number,
    maxActive: number
  ): SpawnSpec | null {
    if (activeCount >= maxActive) return null;

    this.elapsedMs += deltaMs;
    if (this.elapsedMs < intervalMs) return null;

    this.elapsedMs -= intervalMs;
    return this.createSpec(phaseConfig);
  }

  public createImmediate(phaseConfig: PhaseConfig): SpawnSpec {
    return this.createSpec(phaseConfig);
  }

  private createSpec(phaseConfig: PhaseConfig): SpawnSpec {
    let color = randomItem(phaseConfig.availableColors);
    // Prevent boring streaks of 3+ identical colors
    if (color === this.lastColor && this.sameColorRun >= 2 && phaseConfig.availableColors.length > 1) {
      const alternatives = phaseConfig.availableColors.filter((c) => c !== this.lastColor);
      color = randomItem(alternatives);
    }

    if (color === this.lastColor) {
      this.sameColorRun += 1;
    } else {
      this.lastColor = color;
      this.sameColorRun = 1;
    }

    let specialType: SpecialType = 'none';
    if (phaseConfig.specialChance > 0 && Math.random() < phaseConfig.specialChance) {
      const picked = pickWeighted(phaseConfig.specialWeights);
      if (picked) specialType = picked;
    }

    return {
      id: this.nextId++,
      color,
      specialType,
      tapsRequired: specialType === 'fragile' ? 2 : 1,
    };
  }
}
