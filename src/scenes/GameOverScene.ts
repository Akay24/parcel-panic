import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { SCENES } from '../config/constants';
import { GameOverStats, buildGameOverCard } from '../ui/GameOverUI';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super(SCENES.GAME_OVER);
  }

  public create(data: GameOverStats): void {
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

    const scrim = this.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.72).setInteractive();
    scrim.setAlpha(0);
    this.tweens.add({ targets: scrim, alpha: 1, duration: 220 });

    const card = buildGameOverCard(this, width, height, stats, {
      onRestart: () => {
        audioManager.playUiClick();
        this.scene.stop();
        this.scene.stop(SCENES.GAME);
        this.scene.start(SCENES.GAME);
      },
      onMenu: () => {
        audioManager.playUiClick();
        audioManager.stopMusic();
        this.scene.stop();
        this.scene.stop(SCENES.GAME);
        this.scene.start(SCENES.MENU);
      },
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
        audioManager.playUiClick();
        this.scene.stop();
        this.scene.stop(SCENES.GAME);
        this.scene.start(SCENES.GAME);
      }
    };
    this.input.keyboard?.on('keydown', onKey);
    this.events.once('shutdown', () => {
      this.input.keyboard?.off('keydown', onKey);
    });
  }
}
