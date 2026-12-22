import { GAME_CONSTANTS } from '../config/constants';
import { clamp } from '../utils/helpers';

export interface SaveData {
  bestScore: number;
  highestCombo: number;
  totalSorted: number;
  gamesPlayed: number;
  muted: boolean;
  volume: number;
  musicMuted: boolean;
  seenInstructions: boolean;
}

const DEFAULT_SAVE: SaveData = {
  bestScore: 0,
  highestCombo: 0,
  totalSorted: 0,
  gamesPlayed: 0,
  muted: false,
  volume: 0.7,
  musicMuted: false,
  seenInstructions: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SAVE };
  const obj = raw as Record<string, unknown>;
  return {
    bestScore: typeof obj.bestScore === 'number' && Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(obj.bestScore)) : 0,
    highestCombo: typeof obj.highestCombo === 'number' && Number.isFinite(obj.highestCombo) ? Math.max(0, Math.floor(obj.highestCombo)) : 0,
    totalSorted: typeof obj.totalSorted === 'number' && Number.isFinite(obj.totalSorted) ? Math.max(0, Math.floor(obj.totalSorted)) : 0,
    gamesPlayed: typeof obj.gamesPlayed === 'number' && Number.isFinite(obj.gamesPlayed) ? Math.max(0, Math.floor(obj.gamesPlayed)) : 0,
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
    volume: typeof obj.volume === 'number' && Number.isFinite(obj.volume) ? clamp(obj.volume, 0, 1) : 0.7,
    musicMuted: typeof obj.musicMuted === 'boolean' ? obj.musicMuted : false,
    seenInstructions: typeof obj.seenInstructions === 'boolean' ? obj.seenInstructions : false,
  };
}

export class SaveManager {
  private data: SaveData;
  private storageAvailable: boolean;

  constructor(private readonly key: string = GAME_CONSTANTS.STORAGE_KEY) {
    this.storageAvailable = this.checkStorage();
    this.data = this.load();
  }

  private checkStorage(): boolean {
    try {
      const testKey = `${this.key}__test`;
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  private load(): SaveData {
    if (!this.storageAvailable) return { ...DEFAULT_SAVE };
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return { ...DEFAULT_SAVE };
      return sanitizeSave(JSON.parse(raw));
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }

  private persist(): void {
    if (!this.storageAvailable) return;
    try {
      window.localStorage.setItem(this.key, JSON.stringify(this.data));
    } catch {
      // Ignore quota or security errors cleanly.
    }
  }

  public getData(): Readonly<SaveData> {
    return this.data;
  }

  public getBestScore(): number {
    return this.data.bestScore;
  }

  public recordRun(score: number, highestCombo: number, sortedCount: number): boolean {
    const cleanScore = Math.max(0, Math.floor(score));
    const isNewBest = cleanScore > this.data.bestScore;
    if (isNewBest) {
      this.data.bestScore = cleanScore;
    }
    this.data.highestCombo = Math.max(this.data.highestCombo, Math.max(0, Math.floor(highestCombo)));
    this.data.totalSorted += Math.max(0, Math.floor(sortedCount));
    this.data.gamesPlayed += 1;
    this.persist();
    return isNewBest;
  }

  public setMuted(muted: boolean): void {
    this.data.muted = muted;
    this.persist();
  }

  public setMusicMuted(musicMuted: boolean): void {
    this.data.musicMuted = musicMuted;
    this.persist();
  }

  public setVolume(volume: number): void {
    this.data.volume = clamp(volume, 0, 1);
    this.persist();
  }

  public setSeenInstructions(seen: boolean): void {
    this.data.seenInstructions = seen;
    this.persist();
  }
}

export const saveManager = new SaveManager();
