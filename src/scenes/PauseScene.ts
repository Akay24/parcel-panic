import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_CONSTANTS, PALETTE, SCENES } from '../config/constants';
import { createArcadeButton } from '../ui/MainMenu';
import type { GameScene } from './GameScene';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PAUSE);
  }

  public create(): void {
    const { width, height } = this.scale;
    const cardW = Math.min(360, width - 40);
    const cardH = 340;

    this.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.68).setInteractive();

    const card = this.add.container(width / 2, height / 2);
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.5);
    bg.fillRoundedRect(-cardW / 2, -cardH / 2 + 8, cardW, cardH, 20);
    bg.fillStyle(PALETTE.bgPanel, 0.98);
    bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
    bg.lineStyle(2, PALETTE.borderBright, 0.95);
    bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
    card.add(bg);

    const title = this.add
      .text(0, -cardH / 2 + 42, 'PAUSED', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#f8fafc',
        letterSpacing: 3,
      })
      .setOrigin(0.5);
    card.add(title);

    const btnW = Math.min(240, cardW - 60);

    const resumeBtn = createArcadeButton(this, 0, -52, {
      width: btnW,
      height: 46,
      label: 'RESUME',
      fillColor: PALETTE.amber,
      hoverColor: 0xfbbf24,
      textColor: '#0b1020',
      onClick: () => {
        audioManager.playUiClick();
        const gameScene = this.scene.get(SCENES.GAME) as GameScene;
        this.scene.stop();
        gameScene.resumeFromPause();
      },
    });

    const restartBtn = createArcadeButton(this, 0, 8, {
      width: btnW,
      height: 42,
      label: 'RESTART SHIFT',
      fillColor: 0x1e293b,
      hoverColor: 0x334155,
      textColor: '#e2e8f0',
      borderColor: 0x475569,
      fontSize: 15,
      onClick: () => {
        audioManager.playUiClick();
        this.scene.stop();
        this.scene.stop(SCENES.GAME);
        this.scene.start(SCENES.GAME);
      },
    });

    const muteBtn = createArcadeButton(this, 0, 62, {
      width: btnW,
      height: 38,
      label: audioManager.isMuted() ? 'SOUND: OFF' : 'SOUND: ON',
      fillColor: 0x0f172a,
      hoverColor: 0x1e293b,
      textColor: audioManager.isMuted() ? '#f87171' : '#38bdf8',
      borderColor: 0x334155,
      fontSize: 13,
      onClick: () => {
        audioManager.toggleMute();
        const gameScene = this.scene.get(SCENES.GAME) as GameScene;
        gameScene.syncMuteUI();
        this.scene.restart();
      },
    });

    const menuBtn = createArcadeButton(this, 0, 114, {
      width: btnW,
      height: 40,
      label: 'MAIN MENU',
      fillColor: 0x1e293b,
      hoverColor: 0x334155,
      textColor: '#cbd5e1',
      borderColor: 0x475569,
      fontSize: 14,
      onClick: () => {
        audioManager.playUiClick();
        audioManager.stopMusic();
        this.scene.stop();
        this.scene.stop(SCENES.GAME);
        this.scene.start(SCENES.MENU);
      },
    });

    card.add([resumeBtn, restartBtn, muteBtn, menuBtn]);

    const onKey = (event: KeyboardEvent) => {
      if (event.code === 'Escape' || event.code === 'KeyP') {
        const gameScene = this.scene.get(SCENES.GAME) as GameScene;
        this.scene.stop();
        gameScene.resumeFromPause();
      }
    };
    this.input.keyboard?.on('keydown', onKey);
    this.events.once('shutdown', () => {
      this.input.keyboard?.off('keydown', onKey);
    });
  }
}
