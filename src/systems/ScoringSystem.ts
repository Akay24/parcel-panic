import { GAME_CONSTANTS, SpecialType } from '../config/constants';

export interface ScoreAwardResult {
  pointsEarned: number;
  totalScore: number;
  isFastBonus: boolean;
  isStreakBonus: boolean;
  healsMistake: boolean;
}

export class ScoringSystem {
  private score = 0;

  public reset(): void {
    this.score = 0;
  }

  public getScore(): number {
    return this.score;
  }

  public awardDelivery(
    comboMultiplier: number,
    specialType: SpecialType,
    progressOnBelt: number,
    streak: number
  ): ScoreAwardResult {
    let base: number = GAME_CONSTANTS.BASE_SORT_POINTS;
    let isFastBonus = false;
    let isStreakBonus = false;
    let healsMistake = false;

    if (specialType === 'priority' && progressOnBelt <= GAME_CONSTANTS.PRIORITY_FAST_THRESHOLD) {
      base = Math.round(base * GAME_CONSTANTS.PRIORITY_BONUS_MULTIPLIER);
      isFastBonus = true;
    } else if (specialType === 'bonus') {
      base += GAME_CONSTANTS.BONUS_POINTS;
      if (streak >= GAME_CONSTANTS.BONUS_HEAL_COMBO) {
        isStreakBonus = true;
        healsMistake = true;
      }
    } else if (specialType === 'fragile') {
      base += 50;
    } else if (specialType === 'mystery') {
      base += 75;
    }

    const pointsEarned = Math.max(0, Math.round(base * comboMultiplier));
    this.score += pointsEarned;

    return {
      pointsEarned,
      totalScore: this.score,
      isFastBonus,
      isStreakBonus,
      healsMistake,
    };
  }

  public applyPenalty(amount: number = GAME_CONSTANTS.WRONG_PENALTY_POINTS): number {
    this.score = Math.max(0, this.score - amount);
    return this.score;
  }
}
