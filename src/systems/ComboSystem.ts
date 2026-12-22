import { GAME_CONSTANTS } from '../config/constants';

export class ComboSystem {
  private streak = 0;
  private highestStreak = 0;
  private highestMultiplier = 1;

  public reset(): void {
    this.streak = 0;
    this.highestStreak = 0;
    this.highestMultiplier = 1;
  }

  public registerCorrect(): { streak: number; multiplier: number; leveledUp: boolean } {
    const prevMult = this.getMultiplier();
    this.streak += 1;
    this.highestStreak = Math.max(this.highestStreak, this.streak);
    const nextMult = this.getMultiplier();
    this.highestMultiplier = Math.max(this.highestMultiplier, nextMult);
    return {
      streak: this.streak,
      multiplier: nextMult,
      leveledUp: nextMult > prevMult,
    };
  }

  public breakCombo(): void {
    this.streak = 0;
  }

  public getStreak(): number {
    return this.streak;
  }

  public getHighestStreak(): number {
    return this.highestStreak;
  }

  public getHighestMultiplier(): number {
    return this.highestMultiplier;
  }

  public getMultiplier(): number {
    const mult = 1 + Math.floor(this.streak / GAME_CONSTANTS.COMBO_STEP);
    return Math.min(GAME_CONSTANTS.MAX_COMBO_MULTIPLIER, mult);
  }
}
