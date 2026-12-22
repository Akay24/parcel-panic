import Phaser from 'phaser';
import {
  PACKAGE_META,
  PALETTE,
  PackageColor,
  SpecialType,
} from '../config/constants';
import { SortablePackageRef } from '../systems/SortingSystem';
import { getTextResolution } from '../utils/helpers';

export function drawCategorySymbol(
  g: Phaser.GameObjects.Graphics,
  symbol: 'circle' | 'diamond' | 'triangle' | 'square',
  cx: number,
  cy: number,
  radius: number,
  fillColor: number,
  strokeColor = 0xffffff
): void {
  g.fillStyle(fillColor, 1);
  g.lineStyle(Math.max(1.5, radius * 0.14), strokeColor, 0.92);

  if (symbol === 'circle') {
    g.fillCircle(cx, cy, radius * 0.86);
    g.strokeCircle(cx, cy, radius * 0.86);
  } else if (symbol === 'diamond') {
    g.beginPath();
    g.moveTo(cx, cy - radius);
    g.lineTo(cx + radius, cy);
    g.lineTo(cx, cy + radius);
    g.lineTo(cx - radius, cy);
    g.closePath();
    g.fillPath();
    g.strokePath();
  } else if (symbol === 'triangle') {
    g.beginPath();
    g.moveTo(cx, cy - radius * 0.95);
    g.lineTo(cx + radius * 0.96, cy + radius * 0.78);
    g.lineTo(cx - radius * 0.96, cy + radius * 0.78);
    g.closePath();
    g.fillPath();
    g.strokePath();
  } else {
    const s = radius * 1.48;
    g.fillRoundedRect(cx - s / 2, cy - s / 2, s, s, Math.max(2, radius * 0.22));
    g.strokeRoundedRect(cx - s / 2, cy - s / 2, s, s, Math.max(2, radius * 0.22));
  }
}

export class PackageEntity extends Phaser.GameObjects.Container implements SortablePackageRef {
  public readonly id: number;
  public readonly color: PackageColor;
  public readonly specialType: SpecialType;
  public progress = 0;
  public processed = false;
  public tapsRemaining: number;

  private readonly bodyGfx: Phaser.GameObjects.Graphics;
  private readonly glowGfx: Phaser.GameObjects.Graphics;
  private readonly badgeText: Phaser.GameObjects.Text | null = null;
  private boxSize: number;
  private isTarget = false;
  private pulsePhase = 0;

  constructor(
    scene: Phaser.Scene,
    id: number,
    color: PackageColor,
    specialType: SpecialType,
    tapsRequired: number,
    size: number,
    x: number,
    y: number
  ) {
    super(scene, x, y);
    this.id = id;
    this.color = color;
    this.specialType = specialType;
    this.tapsRemaining = tapsRequired;
    this.boxSize = size;
    this.pulsePhase = Math.random() * Math.PI * 2;

    this.glowGfx = scene.add.graphics();
    this.bodyGfx = scene.add.graphics();
    this.add([this.glowGfx, this.bodyGfx]);

    if (specialType !== 'none') {
      const label = this.getSpecialBadgeLabel();
      this.badgeText = scene.add
        .text(0, -size * 0.56, label, {
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          fontSize: `${Math.max(10, Math.round(size * 0.16))}px`,
          fontStyle: 'bold',
          color: specialType === 'mystery' ? '#f5d0fe' : specialType === 'bonus' ? '#cffafe' : '#fef3c7',
          backgroundColor:
            specialType === 'mystery'
              ? '#6b21a8'
              : specialType === 'bonus'
                ? '#0e7490'
                : specialType === 'fragile'
                  ? '#be123c'
                  : '#b45309',
          padding: { x: 7, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setResolution(getTextResolution());
      this.add(this.badgeText);
    }

    this.redraw();
    scene.add.existing(this);

    // Pop-in arrival animation
    this.setScale(0.35);
    scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration: 210,
      ease: 'Back.Out',
    });
  }

  private getSpecialBadgeLabel(): string {
    if (this.specialType === 'priority') return 'PRIORITY';
    if (this.specialType === 'fragile') return this.tapsRemaining > 1 ? 'FRAGILE ×2' : 'TAP AGAIN!';
    if (this.specialType === 'mystery') return 'SHIFT ?';
    if (this.specialType === 'bonus') return 'BONUS +';
    return '';
  }

  public setBoxSize(size: number): void {
    this.boxSize = size;
    if (this.badgeText) {
      this.badgeText.setY(-size * 0.56);
      this.badgeText.setFontSize(`${Math.max(10, Math.round(size * 0.16))}px`);
    }
    this.redraw();
  }

  public setTarget(active: boolean): void {
    if (this.isTarget === active) return;
    this.isTarget = active;
    this.redrawGlow();
  }

  public notifyFragileHit(): void {
    if (this.badgeText) {
      this.badgeText.setText(this.getSpecialBadgeLabel());
      this.badgeText.setBackgroundColor('#d97706');
    }
    this.redraw();
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.14,
      scaleY: 0.9,
      duration: 75,
      yoyo: true,
      ease: 'Quad.Out',
    });
  }

  public tickVisual(deltaMs: number): void {
    this.pulsePhase += deltaMs * 0.008;
    if (this.isTarget || this.specialType !== 'none') {
      this.redrawGlow();
    }
    if (this.isTarget && this.badgeText) {
      this.badgeText.y = -this.boxSize * 0.56 + Math.sin(this.pulsePhase * 1.4) * 2.5;
    }
  }

  private redrawGlow(): void {
    const g = this.glowGfx;
    g.clear();
    const s = this.boxSize;
    const pulse = 0.55 + Math.sin(this.pulsePhase) * 0.25;

    if (this.isTarget) {
      g.lineStyle(3.5, 0xffffff, 0.72 + pulse * 0.25);
      g.strokeRoundedRect(-s * 0.59, -s * 0.59, s * 1.18, s * 1.18, Math.max(8, s * 0.16));
      g.fillStyle(PACKAGE_META[this.color].lightColor, 0.12 + pulse * 0.08);
      g.fillRoundedRect(-s * 0.62, -s * 0.62, s * 1.24, s * 1.24, Math.max(10, s * 0.18));
    }

    if (this.specialType === 'priority') {
      g.lineStyle(3, PALETTE.amberLight, pulse);
      g.strokeRoundedRect(-s * 0.55, -s * 0.55, s * 1.1, s * 1.1, Math.max(7, s * 0.14));
    } else if (this.specialType === 'bonus') {
      g.lineStyle(3, PALETTE.cyan, pulse);
      g.strokeRoundedRect(-s * 0.55, -s * 0.55, s * 1.1, s * 1.1, Math.max(7, s * 0.14));
    } else if (this.specialType === 'mystery') {
      g.lineStyle(3, PALETTE.purple, pulse);
      g.strokeRoundedRect(-s * 0.55, -s * 0.55, s * 1.1, s * 1.1, Math.max(7, s * 0.14));
    }
  }

  private redraw(): void {
    const g = this.bodyGfx;
    g.clear();
    const meta = PACKAGE_META[this.color];
    const s = this.boxSize;
    const half = s / 2;
    const radius = Math.max(7, s * 0.14);

    // Soft directional contact shadow on belt
    g.fillStyle(0x000000, 0.44);
    g.fillRoundedRect(-half + 4, -half + 8, s, s, radius);

    // 3D beveled lower wall
    g.fillStyle(meta.darkColor, 1);
    g.fillRoundedRect(-half, -half + 2, s, s, radius);

    // Main top face
    const inset = Math.max(3, s * 0.055);
    g.fillStyle(meta.color, 1);
    g.fillRoundedRect(-half + inset, -half + inset - 1, s - inset * 2, s - inset * 2 - 2, radius * 0.8);

    // Top-left glossy specular sheen
    g.fillStyle(meta.lightColor, 0.34);
    g.fillRoundedRect(-half + inset + 2, -half + inset + 1, s - inset * 2 - 4, s * 0.24, radius * 0.5);

    // Crisp inner rim highlight
    g.lineStyle(1.5, 0xffffff, 0.25);
    g.strokeRoundedRect(-half + inset + 1, -half + inset, s - inset * 2 - 2, s - inset * 2 - 4, radius * 0.78);

    // Packing tape band with glossy center
    g.fillStyle(0xffffff, 0.2);
    g.fillRect(-half + inset, -Math.max(4, s * 0.065), s - inset * 2, Math.max(8, s * 0.13));

    // Tiny shipping barcode sticker in bottom-left corner
    const stW = Math.max(12, s * 0.22);
    const stH = Math.max(7, s * 0.11);
    const stX = -half + inset + 4;
    const stY = half - inset - stH - 5;
    g.fillStyle(0xf8fafc, 0.82);
    g.fillRoundedRect(stX, stY, stW, stH, 1.5);
    g.fillStyle(0x0f172a, 0.75);
    for (let bx = stX + 2; bx < stX + stW - 2; bx += 3) {
      g.fillRect(bx, stY + 1.5, bx % 2 === 0 ? 1.5 : 1, stH - 3);
    }

    // Inner dark label medallion for ultra-strong symbol contrast
    const badgeR = s * 0.265;
    g.fillStyle(0x0b1020, 0.84);
    g.fillCircle(0, 0, badgeR * 1.12);
    g.lineStyle(1.5, 0xffffff, 0.22);
    g.strokeCircle(0, 0, badgeR * 1.12);

    // Colorblind-accessible shape symbol
    drawCategorySymbol(g, meta.symbol, 0, 0, badgeR * 0.76, meta.lightColor, 0xffffff);

    // Special package overlays
    if (this.specialType === 'fragile') {
      g.lineStyle(2.2, 0xffffff, 0.9);
      const c = half - 5;
      const len = s * 0.16;
      // Corner brackets
      g.strokeLineShape(new Phaser.Geom.Line(-c, -c + len, -c, -c));
      g.strokeLineShape(new Phaser.Geom.Line(-c, -c, -c + len, -c));
      g.strokeLineShape(new Phaser.Geom.Line(c - len, -c, c, -c));
      g.strokeLineShape(new Phaser.Geom.Line(c, -c, c, -c + len));
      g.strokeLineShape(new Phaser.Geom.Line(-c, c - len, -c, c));
      g.strokeLineShape(new Phaser.Geom.Line(-c, c, -c + len, c));
      g.strokeLineShape(new Phaser.Geom.Line(c - len, c, c, c));
      g.strokeLineShape(new Phaser.Geom.Line(c, c, c, c - len));
    } else if (this.specialType === 'priority') {
      // Gold corner triangle stamp
      g.fillStyle(PALETTE.amberLight, 1);
      g.fillTriangle(half - 4, -half + 4, half - 4 - s * 0.24, -half + 4, half - 4, -half + 4 + s * 0.24);
    } else if (this.specialType === 'bonus') {
      // Ribbon cross shimmer
      g.fillStyle(0x67e8f9, 0.5);
      g.fillRect(-3, -half + inset, 6, s - inset * 2 - 2);
    }

    this.redrawGlow();
  }

  public animateToBin(targetX: number, targetY: number, onComplete: () => void): void {
    this.setTarget(false);
    this.scene.tweens.add({
      targets: this,
      x: targetX,
      y: targetY,
      scaleX: 0.45,
      scaleY: 0.45,
      alpha: 0.35,
      angle: Phaser.Math.Between(-24, 24),
      duration: 340,
      ease: 'Cubic.In',
      onComplete: () => {
        onComplete();
        this.destroy();
      },
    });
  }

  public animateWrong(onComplete: () => void): void {
    this.setTarget(false);
    this.scene.tweens.add({
      targets: this,
      y: this.y - 34,
      alpha: 0,
      scaleX: 1.24,
      scaleY: 1.24,
      angle: Phaser.Math.Between(-18, 18),
      duration: 340,
      ease: 'Quad.Out',
      onComplete: () => {
        onComplete();
        this.destroy();
      },
    });
  }

  public animateMissed(onComplete: () => void): void {
    this.setTarget(false);
    this.scene.tweens.add({
      targets: this,
      x: this.x + 56,
      y: this.y + 125,
      alpha: 0,
      angle: 65,
      scaleX: 0.65,
      scaleY: 0.65,
      duration: 380,
      ease: 'Quad.In',
      onComplete: () => {
        onComplete();
        this.destroy();
      },
    });
  }
}
