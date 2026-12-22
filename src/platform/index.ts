import { GamePixAdapter } from './GamePixAdapter';
import { NoOpAdapter } from './NoOpAdapter';
import type { PlatformAdapter } from './PlatformAdapter';

function createPlatformAdapter(): PlatformAdapter {
  const gamePix = new GamePixAdapter();
  if (gamePix.isAvailable) {
    return gamePix;
  }
  return new NoOpAdapter();
}

export const platformAdapter: PlatformAdapter = createPlatformAdapter();
export type { AdResult, PlatformAdapter, PlatformPauseHandlers } from './PlatformAdapter';
