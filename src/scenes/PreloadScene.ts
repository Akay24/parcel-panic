import Phaser from 'phaser';
import { SCENES } from '../config/constants';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PRELOAD);
  }

  public create(): void {
    // Generate lightweight shared particle texture once
    if (!this.textures.exists('spark')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(6, 6, 6);
      g.generateTexture('spark', 12, 12);
      g.destroy();
    }

    const loader = document.getElementById('boot-loader');
    if (loader) {
      loader.classList.add('hidden');
      window.setTimeout(() => loader.remove(), 300);
    }

    this.scene.start(SCENES.MENU);
  }
}
