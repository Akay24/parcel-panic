import { GAME_CONSTANTS, MistakeReason } from '../config/constants';

export class ProgressionSystem {
  private sortedCount = 0;
  private mistakes = 0;
  private lastMistakeReason: MistakeReason | null = null;
  private readonly maxMistakes: number;

  constructor(maxMistakes: number = GAME_CONSTANTS.MAX_MISTAKES) {
    this.maxMistakes = maxMistakes;
  }

  public reset(): void {
    this.sortedCount = 0;
    this.mistakes = 0;
    this.lastMistakeReason = null;
  }

  public recordSorted(): number {
    this.sortedCount += 1;
    return this.sortedCount;
  }

  public recordMistake(reason: MistakeReason): {
    mistakes: number;
    remaining: number;
    isGameOver: boolean;
  } {
    this.mistakes = Math.min(this.maxMistakes, this.mistakes + 1);
    this.lastMistakeReason = reason;
    return {
      mistakes: this.mistakes,
      remaining: this.getRemainingMistakes(),
      isGameOver: this.isGameOver(),
    };
  }

  public healMistake(): boolean {
    if (this.mistakes <= 0) return false;
    this.mistakes -= 1;
    return true;
  }

  public getSortedCount(): number {
    return this.sortedCount;
  }

  public getMistakes(): number {
    return this.mistakes;
  }

  public getMaxMistakes(): number {
    return this.maxMistakes;
  }

  public getRemainingMistakes(): number {
    return Math.max(0, this.maxMistakes - this.mistakes);
  }

  public getLastMistakeReason(): MistakeReason | null {
    return this.lastMistakeReason;
  }

  public isGameOver(): boolean {
    return this.mistakes >= this.maxMistakes;
  }
}
