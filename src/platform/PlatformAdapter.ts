export interface AdResult {
  success: boolean;
}

export interface PlatformPauseHandlers {
  onPause: () => void;
  onResume: () => void;
}

/**
 * Clean platform-agnostic adapter interface.
 * Keeps core gameplay isolated from any specific HTML5 portal SDK
 * (GamePix, GameMonetize, Playgama, CrazyGames, Poki).
 */
export interface PlatformAdapter {
  readonly name: string;
  readonly isAvailable: boolean;
  init(handlers: PlatformPauseHandlers): void;
  reportLoading(percent: number): void;
  reportLoaded(): Promise<void>;
  reportGameStart(): void;
  reportScore(score: number): void;
  reportLevel(level: number): void;
  reportHappyMoment(type: string): void;
  showInterstitial(): Promise<AdResult>;
  showRewarded(): Promise<AdResult>;
  destroy(): void;
}
