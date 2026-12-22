import { GameMonetizeAdapter } from './GameMonetizeAdapter';
import { GamePixAdapter } from './GamePixAdapter';
import { NoOpAdapter } from './NoOpAdapter';
import { PlaygamaAdapter } from './PlaygamaAdapter';
import type { PlatformAdapter } from './PlatformAdapter';

function createPlatformAdapter(): PlatformAdapter {
  const playgama = new PlaygamaAdapter();
  if (playgama.isAvailable) {
    return playgama;
  }
  const gm = new GameMonetizeAdapter();
  if (gm.isAvailable) {
    return gm;
  }
  const gamePix = new GamePixAdapter();
  if (gamePix.isAvailable) {
    return gamePix;
  }
  return new NoOpAdapter();
}

export const platformAdapter: PlatformAdapter = createPlatformAdapter();
export type { AdResult, PlatformAdapter, PlatformPauseHandlers } from './PlatformAdapter';
