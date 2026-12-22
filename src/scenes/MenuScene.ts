import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import {
  GAME_CONSTANTS,
  PACKAGE_COLORS,
  PACKAGE_META,
  PALETTE,
  SCENES,
} from '../config/constants';
import { computeLayout } from '../config/gameConfig';
import { Conveyor } from '../entities/Conveyor';
import { drawCategorySymbol } from '../entities/Package';
import { saveManager } from '../storage/SaveManager';
import { createArcadeButton, drawWarehouseBackdrop } from '../ui/MainMenu';
import { formatScore, getTextResolution } from '../utils/helpers';

interface DemoBox {
  gfx: Phaser.GameObjects.Graphics;
  progress: number;
  colorIndex: number;
}

export class MenuScene extends Phaser.Scene {
  private bgGfx!: Phaser.GameObjects.Graphics;
  private conveyor!: Conveyor;
  private uiRoot!: Phaser.GameObjects.Container;
  private howToModal: Phaser.GameObjects.Container | null = null;
  private demoBoxes: DemoBox[] = [];
  private resizeHandler!: (size: Phaser.Structs.Size) => void;

  constructor() {
    super(SCENES.MENU);
  }

  public create(): void {
    const { width, height } = this.scale;
    this.bgGfx = this.add.graphics();
    drawWarehouseBackdrop(this.bgGfx, width, height);

    const layout = computeLayout(width, height);
    this.conveyor = new Conveyor(
      this,
      {
        ...layout,
        beltY: Math.round(height * 0.72),
        beltHeight: Math.round(Math.min(96, Math.max(66, height * 0.13))),
        beltStartX: -40,
        beltEndX: width + 40,
        beltLength: width + 80,
      },
      false
    );

    this.demoBoxes = [];
    for (let i = 0; i < 4; i++) {
      const gfx = this.add.graphics();
      this.demoBoxes.push({ gfx, progress: i * 0.26, colorIndex: i });
    }
    this.redrawDemoBoxes();

    this.buildUI();

    this.resizeHandler = () => {
      this.scene.restart();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.resizeHandler);
      this.conveyor.destroy();
      this.demoBoxes = [];
      this.howToModal = null;
    });

    (window as unknown as Record<string, unknown>).__PARCEL_PANIC__ = {
      state: 'MENU',
      bestScore: saveManager.getBestScore(),
    };
  }

  private buildUI(): void {
    const { width, height } = this.scale;
    const isNarrow = width < 480;
    this.uiRoot = this.add.container(0, 0).setDepth(20);

    // Best score pill
    const bestScore = saveManager.getBestScore();
    const bestPill = this.add
      .text(width / 2, Math.max(36, height * 0.08), `BEST SCORE  ${formatScore(bestScore)}`, {
        fontFamily: GAME_CONSTANTS.MONO_FAMILY,
        fontSize: isNarrow ? '12px' : '13px',
        fontStyle: 'bold',
        color: '#fcd34d',
        backgroundColor: '#1e293b',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5);

    const res = getTextResolution();
    // Title block
    const titleY = Math.max(108, height * 0.22);
    const title = this.add
      .text(width / 2, titleY, GAME_CONSTANTS.GAME_TITLE, {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: isNarrow ? '38px' : Math.min(62, Math.round(width * 0.055)) + 'px',
        fontStyle: 'bold',
        color: '#f8fafc',
        letterSpacing: isNarrow ? 3 : 6,
      })
      .setOrigin(0.5)
      .setResolution(res);
    title.setShadow(0, 5, '#020617', 12, false, true);

    const subtitle = this.add
      .text(width / 2, titleY + (isNarrow ? 36 : 46), GAME_CONSTANTS.GAME_SUBTITLE, {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: isNarrow ? '15px' : '19px',
        fontStyle: 'bold',
        color: '#f59e0b',
        letterSpacing: isNarrow ? 5 : 8,
      })
      .setOrigin(0.5)
      .setResolution(res);

    const tagline = this.add
      .text(width / 2, titleY + (isNarrow ? 64 : 78), 'Sort fast. Build combos. Survive the night shift.', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: isNarrow ? '13px' : '15px',
        color: PALETTE.textSecondary,
      })
      .setOrigin(0.5)
      .setResolution(res);

    const btnW = Math.min(280, width - 64);
    const btnStartY = Math.max(titleY + (isNarrow ? 118 : 138), height * 0.44);

    const playBtn = createArcadeButton(this, width / 2, btnStartY, {
      width: btnW,
      height: 54,
      label: 'PLAY SHIFT',
      fillColor: PALETTE.amber,
      hoverColor: 0xfbbf24,
      textColor: '#0b1020',
      fontSize: 19,
      onClick: () => {
        audioManager.unlock();
        audioManager.playUiClick();
        this.scene.start(SCENES.GAME);
      },
    });

    const howToBtn = createArcadeButton(this, width / 2, btnStartY + 66, {
      width: btnW,
      height: 44,
      label: 'HOW TO PLAY',
      fillColor: 0x1e293b,
      hoverColor: 0x334155,
      textColor: '#e2e8f0',
      borderColor: 0x475569,
      fontSize: 15,
      onClick: () => {
        audioManager.unlock();
        audioManager.playUiClick();
        this.openHowToModal();
      },
    });

    const soundBtn = createArcadeButton(this, width / 2, btnStartY + 122, {
      width: Math.min(200, btnW),
      height: 38,
      label: audioManager.isMuted() ? 'SOUND: OFF' : 'SOUND: ON',
      fillColor: 0x0f172a,
      hoverColor: 0x1e293b,
      textColor: audioManager.isMuted() ? '#f87171' : '#38bdf8',
      borderColor: 0x334155,
      fontSize: 13,
      onClick: () => {
        audioManager.unlock();
        audioManager.toggleMute();
        this.scene.restart();
      },
    });

    const footer = this.add
      .text(width / 2, height - 22, 'Desktop: Keys 1–4 or Click   ·   Mobile: Tap Sorting Bins', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '12px',
        color: PALETTE.textMuted,
      })
      .setOrigin(0.5);

    this.uiRoot.add([bestPill, title, subtitle, tagline, playBtn, howToBtn, soundBtn, footer]);

    // Subtle idle float on title
    this.tweens.add({
      targets: [title, subtitle],
      y: '-=4',
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  private openHowToModal(): void {
    if (this.howToModal) return;
    saveManager.setSeenInstructions(true);

    const { width, height } = this.scale;
    const cardW = Math.min(540, width - 32);
    const cardH = Math.min(470, height - 44);
    const modal = this.add.container(0, 0).setDepth(100);

    const scrim = this.add
      .rectangle(width / 2, height / 2, width, height, 0x020617, 0.76)
      .setInteractive();
    modal.add(scrim);

    const card = this.add.container(width / 2, height / 2);
    const bg = this.add.graphics();
    bg.fillStyle(PALETTE.bgPanel, 0.98);
    bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
    bg.lineStyle(2, PALETTE.borderBright, 0.95);
    bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
    card.add(bg);

    const heading = this.add
      .text(0, -cardH / 2 + 34, 'HOW TO PLAY', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#f8fafc',
        letterSpacing: 2,
      })
      .setOrigin(0.5);
    card.add(heading);

    // 4 category legend rows
    const legendTop = -cardH / 2 + 86;
    const rowGap = 38;
    PACKAGE_COLORS.forEach((c, idx) => {
      const meta = PACKAGE_META[c];
      const ry = legendTop + idx * rowGap;
      const g = this.add.graphics();
      drawCategorySymbol(g, meta.symbol, -cardW / 2 + 48, ry, 12, meta.color, 0xffffff);
      card.add(g);

      const line = this.add
        .text(-cardW / 2 + 78, ry, `[${meta.keyBind}]  ${meta.label}`, {
          fontFamily: GAME_CONSTANTS.MONO_FAMILY,
          fontSize: '14px',
          fontStyle: 'bold',
          color: meta.cssLight,
        })
        .setOrigin(0, 0.5);
      card.add(line);
    });

    const rulesY = legendTop + 164;
    const rules = [
      '• Match the front-most parcel to its bin before it drops off.',
      '• Build streaks to raise your combo multiplier up to ×5.',
      '• Special parcels: PRIORITY (fast bonus), FRAGILE (tap ×2),',
      '  BONUS (+pts & heals 1 mistake on streak), SHIFT? (swaps bins).',
      `• Mistake limit: ${GAME_CONSTANTS.MAX_MISTAKES} errors end the shift.`,
    ];

    const bodyText = this.add
      .text(-cardW / 2 + 28, rulesY, rules.join('\n'), {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: cardW < 380 ? '12px' : '13px',
        color: '#cbd5e1',
        lineSpacing: 8,
        wordWrap: { width: cardW - 56 },
      })
      .setOrigin(0, 0);
    card.add(bodyText);

    const closeBtn = createArcadeButton(this, 0, cardH / 2 - 42, {
      width: Math.min(220, cardW - 80),
      height: 44,
      label: 'GOT IT',
      fillColor: PALETTE.amber,
      hoverColor: 0xfbbf24,
      textColor: '#0b1020',
      onClick: () => {
        audioManager.playUiClick();
        this.howToModal?.destroy(true);
        this.howToModal = null;
      },
    });
    card.add(closeBtn);
    modal.add(card);

    this.howToModal = modal;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(50, delta);
    this.conveyor.update(dt, 0.08);
    for (const box of this.demoBoxes) {
      box.progress += 0.08 * (dt / 1000);
      if (box.progress > 1.08) {
        box.progress = -0.06;
        box.colorIndex = (box.colorIndex + 1) % PACKAGE_COLORS.length;
      }
    }
    this.redrawDemoBoxes();
  }

  private redrawDemoBoxes(): void {
    const { width, height } = this.scale;
    const beltY = Math.round(height * 0.72);
    const size = Math.round(Math.min(64, Math.max(44, height * 0.09)));
    for (const box of this.demoBoxes) {
      const x = -40 + box.progress * (width + 80);
      const color = PACKAGE_COLORS[box.colorIndex];
      const meta = PACKAGE_META[color];
      const g = box.gfx;
      g.clear();
      g.setAlpha(0.75);
      g.fillStyle(meta.darkColor, 1);
      g.fillRoundedRect(x - size / 2, beltY - size / 2, size, size, 9);
      g.fillStyle(meta.color, 1);
      g.fillRoundedRect(x - size / 2 + 3, beltY - size / 2 + 3, size - 6, size - 8, 7);
      drawCategorySymbol(g, meta.symbol, x, beltY, size * 0.22, meta.lightColor, 0xffffff);
    }
  }
}
