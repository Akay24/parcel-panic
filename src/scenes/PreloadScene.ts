import Phaser from 'phaser';
import { SCENES } from '../config/constants';
import { platformAdapter } from '../platform';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PRELOAD);
  }

  public create(): void {
    platformAdapter.reportLoading(40);

    // Generate lightweight shared particle texture once
    if (!this.textures.exists('spark')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(6, 6, 6);
      g.generateTexture('spark', 12, 12);
      g.destroy();
    }

    platformAdapter.reportLoading(100);

    const loader = document.getElementById('boot-loader');
    if (loader) {
      loader.classList.add('hidden');
      window.setTimeout(() => loader.remove(), 300);
    }

    void platformAdapter.reportLoaded().finally(() => {
      this.scene.start(SCENES.MENU);
    });
  }
}
