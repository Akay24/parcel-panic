import { PackageColor, SpecialType } from '../config/constants';

export interface SortablePackageRef {
  id: number;
  color: PackageColor;
  specialType: SpecialType;
  progress: number;
  processed: boolean;
  tapsRemaining: number;
}

export type SortOutcome =
  | { type: 'NONE' }
  | { type: 'FRAGILE_TAP'; pkg: SortablePackageRef }
  | { type: 'CORRECT'; pkg: SortablePackageRef; triggersRuleShift: boolean }
  | { type: 'WRONG'; pkg: SortablePackageRef; chosenColor: PackageColor };

export class SortingSystem {
  /**
   * Finds the front-most unprocessed package on the conveyor (closest to drop-off).
   */
  public getTargetPackage<T extends SortablePackageRef>(packages: readonly T[]): T | null {
    let best: T | null = null;
    for (const pkg of packages) {
      if (pkg.processed) continue;
      if (!best || pkg.progress > best.progress) {
        best = pkg;
      }
    }
    return best;
  }

  /**
   * Evaluates a player's bin selection against the front-most active package.
   */
  public evaluateSort<T extends SortablePackageRef>(
    packages: readonly T[],
    chosenColor: PackageColor,
    minProgress = 0.08
  ): SortOutcome {
    const target = this.getTargetPackage(packages);
    if (!target || target.progress < minProgress) {
      return { type: 'NONE' };
    }

    if (target.color !== chosenColor) {
      target.processed = true;
      return { type: 'WRONG', pkg: target, chosenColor };
    }

    if (target.specialType === 'fragile' && target.tapsRemaining > 1) {
      target.tapsRemaining -= 1;
      return { type: 'FRAGILE_TAP', pkg: target };
    }

    target.processed = true;
    target.tapsRemaining = 0;
    return {
      type: 'CORRECT',
      pkg: target,
      triggersRuleShift: target.specialType === 'mystery',
    };
  }
}
