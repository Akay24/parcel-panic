import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { SCENES } from '../config/constants';
import { platformAdapter } from '../platform';
import { GameOverStats, buildGameOverCard } from '../ui/GameOverUI';

export class GameOverScene extends Phaser.Scene {
  private transitioning = false;

  constructor() {
    super(SCENES.GAME_OVER);
  }

  public create(data: GameOverStats): void {
    this.transitioning = false;
    const { width, height } = this.scale;
    const stats: GameOverStats = data ?? {
      score: 0,
      bestScore: 0,
      isNewBest: false,
      highestCombo: 1,
      sortedCount: 0,
      mistakes: 0,
      reason: null,
    };

    const runTransition = (target: 'restart' | 'menu') => {
      if (this.transitioning) return;
      this.transitioning = true;
      audioManager.playUiClick();

      void platformAdapter.showInterstitial().finally(() => {
        this.scene.stop();
        this.scene.stop(SCENES.GAME);
        if (target === 'restart') {
          this.scene.start(SCENES.GAME);
        } else {
          audioManager.stopMusic();
          this.scene.start(SCENES.MENU);
        }
      });
    };

    const scrim = this.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.72).setInteractive();
    scrim.setAlpha(0);
    this.tweens.add({ targets: scrim, alpha: 1, duration: 220 });

    const card = buildGameOverCard(this, width, height, stats, {
      onRestart: () => runTransition('restart'),
      onMenu: () => runTransition('menu'),
    });

    card.setScale(0.84).setAlpha(0);
    this.tweens.add({
      targets: card,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 280,
      ease: 'Back.Out',
    });

    const onKey = (event: KeyboardEvent) => {
      if (event.code === 'Enter' || event.code === 'Space' || event.code === 'KeyR') {
        runTransition('restart');
      }
    };
    this.input.keyboard?.on('keydown', onKey);
    this.events.once('shutdown', () => {
      this.input.keyboard?.off('keydown', onKey);
    });
  }
}
