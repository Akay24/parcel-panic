import Phaser from 'phaser';
import { DifficultyPhase, GAME_CONSTANTS, PALETTE, PHASE_CONFIGS } from '../config/constants';
import { ResponsiveLayout } from '../config/gameConfig';
import { formatScore, getTextResolution } from '../utils/helpers';

export class HUD {
  private readonly container: Phaser.GameObjects.Container;
  private readonly bgGfx: Phaser.GameObjects.Graphics;
  private readonly scoreLabel: Phaser.GameObjects.Text;
  private readonly scoreValue: Phaser.GameObjects.Text;
  private readonly bestValue: Phaser.GameObjects.Text;
  private readonly comboValue: Phaser.GameObjects.Text;
  private readonly phaseText: Phaser.GameObjects.Text;
  private readonly livesGfx: Phaser.GameObjects.Graphics;
  private readonly pauseBtn: Phaser.GameObjects.Container;
  private readonly muteBtn: Phaser.GameObjects.Container;
  private readonly muteText: Phaser.GameObjects.Text;
  private layout: ResponsiveLayout;
  private lastMistakes = 0;
  private lastMaxMistakes: number = GAME_CONSTANTS.MAX_MISTAKES;
  private lastPhase: DifficultyPhase = 1;

  constructor(
    scene: Phaser.Scene,
    layout: ResponsiveLayout,
    callbacks: {
      onPause: () => void;
      onMuteToggle: () => void;
    },
    initialMuted: boolean
  ) {
    this.layout = layout;
    this.container = scene.add.container(0, 0).setDepth(50);
    this.bgGfx = scene.add.graphics();
    this.livesGfx = scene.add.graphics();

    const res = getTextResolution();
    this.scoreLabel = scene.add
      .text(0, 0, 'SCORE', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '10px',
        fontStyle: 'bold',
        color: PALETTE.textMuted,
        letterSpacing: 1.5,
      })
      .setResolution(res);

    this.scoreValue = scene.add
      .text(0, 0, '0', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '26px',
        fontStyle: 'bold',
        color: PALETTE.textPrimary,
      })
      .setResolution(res);

    this.bestValue = scene.add
      .text(0, 0, 'BEST 0', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fcd34d',
      })
      .setResolution(res);

    this.comboValue = scene.add
      .text(0, 0, '×1', {
        fontFamily: GAME_CONSTANTS.MONO_FAMILY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0.5)
      .setResolution(res);

    this.phaseText = scene.add
      .text(0, 0, 'PHASE 1 · TRAINING', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#86efac',
        backgroundColor: '#14532d',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setResolution(res);

    // Pause button
    const pauseBg = scene.add.graphics();
    const pauseLabel = scene.add
      .text(0, 0, '❚❚', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);
    const pauseZone = scene.add.zone(0, 0, 40, 38).setInteractive({ useHandCursor: true });
    pauseZone.on('pointerdown', callbacks.onPause);
    this.pauseBtn = scene.add.container(0, 0, [pauseBg, pauseLabel, pauseZone]);
    this.drawIconBtnBg(pauseBg, 40, 36);

    // Mute button
    const muteBg = scene.add.graphics();
    this.muteText = scene.add
      .text(0, 0, initialMuted ? 'OFF' : 'SFX', {
        fontFamily: GAME_CONSTANTS.MONO_FAMILY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: initialMuted ? '#f87171' : '#38bdf8',
      })
      .setOrigin(0.5);
    const muteZone = scene.add.zone(0, 0, 46, 38).setInteractive({ useHandCursor: true });
    muteZone.on('pointerdown', callbacks.onMuteToggle);
    this.muteBtn = scene.add.container(0, 0, [muteBg, this.muteText, muteZone]);
    this.drawIconBtnBg(muteBg, 46, 36);

    this.container.add([
      this.bgGfx,
      this.livesGfx,
      this.scoreLabel,
      this.scoreValue,
      this.bestValue,
      this.comboValue,
      this.phaseText,
      this.pauseBtn,
      this.muteBtn,
    ]);

    this.updateLayout(layout);
  }

  private drawIconBtnBg(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
    g.clear();
    g.fillStyle(0x1e293b, 0.92);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
    g.lineStyle(1.5, 0x3b4f73, 0.9);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
  }

  public updateLayout(layout: ResponsiveLayout): void {
    this.layout = layout;
    const { width, hudHeight, isPortrait } = layout;

    const g = this.bgGfx;
    g.clear();
    g.fillStyle(0x0b1020, 0.88);
    g.fillRect(0, 0, width, hudHeight);
    g.lineStyle(1.5, 0x263554, 0.95);
    g.lineBetween(0, hudHeight, width, hudHeight);

    const padX = Math.max(14, Math.min(28, width * 0.03));

    if (isPortrait) {
      this.scoreLabel.setPosition(padX, 10);
      this.scoreValue.setFontSize('24px').setPosition(padX, 22);
      this.bestValue.setFontSize('11px').setPosition(padX, 52);

      this.comboValue.setFontSize('18px').setPosition(width * 0.52, 34);
      this.phaseText.setFontSize('10px').setPosition(width * 0.5, hudHeight - 16);

      this.pauseBtn.setPosition(width - padX - 20, 32);
      this.muteBtn.setPosition(width - padX - 70, 32);
    } else {
      this.scoreLabel.setPosition(padX, 11);
      this.scoreValue.setFontSize('28px').setPosition(padX, 24);
      this.bestValue.setFontSize('12px').setPosition(padX + 128, 34);

      this.comboValue.setFontSize('22px').setPosition(width * 0.42, hudHeight / 2);
      this.phaseText.setFontSize('11px').setPosition(width * 0.58, hudHeight / 2);

      this.pauseBtn.setPosition(width - padX - 20, hudHeight / 2);
      this.muteBtn.setPosition(width - padX - 72, hudHeight / 2);
    }

    this.drawLives(this.lastMistakes, this.lastMaxMistakes);
  }

  public updateStats(
    score: number,
    bestScore: number,
    comboMultiplier: number,
    phase: DifficultyPhase,
    mistakes: number,
    maxMistakes: number
  ): void {
    this.scoreValue.setText(formatScore(score));
    this.bestValue.setText(`BEST ${formatScore(bestScore)}`);

    this.comboValue.setText(`×${comboMultiplier}`);
    this.comboValue.setColor(
      comboMultiplier >= 4
        ? '#f43f5e'
        : comboMultiplier === 3
          ? '#f59e0b'
          : comboMultiplier === 2
            ? '#38bdf8'
            : '#94a3b8'
    );

    if (phase !== this.lastPhase) {
      this.lastPhase = phase;
      const cfg = PHASE_CONFIGS[phase - 1];
      this.phaseText.setText(`P${phase} · ${cfg.name}`);
      const bg =
        phase === 1
          ? '#14532d'
          : phase === 2
            ? '#1e3a8a'
            : phase === 3
              ? '#78350f'
              : '#7f1d1d';
      const fg =
        phase === 1
          ? '#86efac'
          : phase === 2
            ? '#93c5fd'
            : phase === 3
              ? '#fde68a'
              : '#fecaca';
      this.phaseText.setBackgroundColor(bg);
      this.phaseText.setColor(fg);
    }

    this.lastMistakes = mistakes;
    this.lastMaxMistakes = maxMistakes;
    this.drawLives(mistakes, maxMistakes);
  }

  public setMuted(muted: boolean): void {
    this.muteText.setText(muted ? 'OFF' : 'SFX');
    this.muteText.setColor(muted ? '#f87171' : '#38bdf8');
  }

  private drawLives(mistakes: number, maxMistakes: number): void {
    const g = this.livesGfx;
    g.clear();
    const { width, hudHeight, isPortrait } = this.layout;
    const remaining = Math.max(0, maxMistakes - mistakes);
    const dotSize = isPortrait ? 10 : 12;
    const gap = isPortrait ? 15 : 18;
    const totalW = (maxMistakes - 1) * gap;
    const startX = isPortrait ? width - 26 - totalW : width - 140 - totalW;
    const cy = isPortrait ? hudHeight - 16 : hudHeight / 2;

    for (let i = 0; i < maxMistakes; i++) {
      const alive = i < remaining;
      const x = startX + i * gap;
      g.fillStyle(alive ? 0x22c55e : 0x334155, alive ? 1 : 0.65);
      g.fillCircle(x, cy, dotSize / 2);
      g.lineStyle(1.5, alive ? 0x86efac : 0x64748b, 0.85);
      g.strokeCircle(x, cy, dotSize / 2);
    }
  }

  public pulseCombo(): void {
    this.comboValue.scene.tweens.killTweensOf(this.comboValue);
    this.comboValue.setScale(1);
    this.comboValue.scene.tweens.add({
      targets: this.comboValue,
      scaleX: 1.35,
      scaleY: 1.35,
      duration: 110,
      yoyo: true,
      ease: 'Back.Out',
    });
  }

  public destroy(): void {
    this.container.destroy(true);
  }
}
