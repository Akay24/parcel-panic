import type { AdResult, PlatformAdapter, PlatformPauseHandlers } from './PlatformAdapter';

/**
 * Minimal type declarations matching official GameMonetize HTML5 SDK:
 * https://gamemonetize.com/sdk
 */
interface GameMonetizeSDK {
  showBanner?: () => void;
}

interface GameMonetizeEvent {
  name?: 'SDK_GAME_PAUSE' | 'SDK_GAME_START' | 'SDK_READY' | string;
}

interface GameMonetizeOptions {
  gameId: string;
  onEvent?: (event: GameMonetizeEvent) => void;
}

declare global {
  interface Window {
    SDK_OPTIONS?: GameMonetizeOptions;
    sdk?: GameMonetizeSDK;
    __GM_EVENT_BRIDGE__?: (event: GameMonetizeEvent) => void;
  }
}

/**
 * Official GameMonetize HTML5 SDK adapter.
 * Uses only documented SDK_OPTIONS events (SDK_GAME_PAUSE, SDK_GAME_START, SDK_READY)
 * and sdk.showBanner() at natural game transitions.
 */
export class GameMonetizeAdapter implements PlatformAdapter {
  public readonly name = 'gamemonetize';
  private initialized = false;
  private adResolver: ((result: AdResult) => void) | null = null;
  private adTimeout: number | null = null;

  public get isAvailable(): boolean {
    return typeof window !== 'undefined' && Boolean(window.SDK_OPTIONS?.gameId);
  }

  public init(handlers: PlatformPauseHandlers): void {
    if (this.initialized) return;
    this.initialized = true;

    window.__GM_EVENT_BRIDGE__ = (event: GameMonetizeEvent) => {
      switch (event?.name) {
        case 'SDK_GAME_PAUSE':
          handlers.onPause();
          break;
        case 'SDK_GAME_START':
          handlers.onResume();
          this.resolvePendingAd(true);
          break;
        case 'SDK_READY':
          break;
      }
    };
  }

  private resolvePendingAd(success: boolean): void {
    if (this.adTimeout !== null) {
      window.clearTimeout(this.adTimeout);
      this.adTimeout = null;
    }
    if (this.adResolver) {
      const done = this.adResolver;
      this.adResolver = null;
      done({ success });
    }
  }

  public reportLoading(_percent: number): void {}
  public async reportLoaded(): Promise<void> {}
  public reportGameStart(): void {}
  public reportScore(_score: number): void {}
  public reportLevel(_level: number): void {}
  public reportHappyMoment(_type: string): void {}

  public async showInterstitial(): Promise<AdResult> {
    if (typeof window === 'undefined' || typeof window.sdk?.showBanner !== 'function') {
      return { success: false };
    }

    return new Promise<AdResult>((resolve) => {
      this.adResolver = resolve;
      // Safety fallback so a skipped/blocked/frequency-capped ad never locks the UI
      this.adTimeout = window.setTimeout(() => {
        this.resolvePendingAd(false);
      }, 1500);

      try {
        window.sdk!.showBanner!();
      } catch {
        this.resolvePendingAd(false);
      }
    });
  }

  public async showRewarded(): Promise<AdResult> {
    return { success: false };
  }

  public destroy(): void {
    this.resolvePendingAd(false);
    if (typeof window !== 'undefined') {
      delete window.__GM_EVENT_BRIDGE__;
    }
    this.initialized = false;
  }
}
