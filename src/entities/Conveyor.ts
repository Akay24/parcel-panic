import Phaser from 'phaser';
import { GAME_CONSTANTS, PALETTE } from '../config/constants';
import { ResponsiveLayout } from '../config/gameConfig';

/**
 * Animated warehouse conveyor belt with moving ribs, metallic rails,
 * sorting-zone scanner overlay, and end-of-line drop chute.
 */
export class Conveyor {
  private readonly container: Phaser.GameObjects.Container;
  private readonly staticGfx: Phaser.GameObjects.Graphics;
  private readonly ribGfx: Phaser.GameObjects.Graphics;
  private readonly scannerGfx: Phaser.GameObjects.Graphics;
  private readonly labelText: Phaser.GameObjects.Text;
  private layout: ResponsiveLayout;
  private ribOffset = 0;
  private scannerPulse = 0;
  private readonly showSortZone: boolean;

  constructor(scene: Phaser.Scene, layout: ResponsiveLayout, showSortZone = true) {
    this.layout = layout;
    this.showSortZone = showSortZone;
    this.container = scene.add.container(0, 0);
    this.staticGfx = scene.add.graphics();
    this.ribGfx = scene.add.graphics();
    this.scannerGfx = scene.add.graphics();
    this.labelText = scene.add
      .text(0, 0, 'SORT ZONE', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fcd34d',
        letterSpacing: 2,
      })
      .setOrigin(0.5, 1)
      .setAlpha(showSortZone ? 0.8 : 0);

    this.container.add([this.staticGfx, this.ribGfx, this.scannerGfx, this.labelText]);
    this.drawStatic();
    this.drawRibs();
  }

  public getContainer(): Phaser.GameObjects.Container {
    return this.container;
  }

  public updateLayout(layout: ResponsiveLayout): void {
    this.layout = layout;
    this.drawStatic();
    this.drawRibs();
  }

  public update(deltaMs: number, speedFraction: number): void {
    const pxPerSec = speedFraction * this.layout.beltLength;
    const ribSpacing = 38;
    this.ribOffset = (this.ribOffset + pxPerSec * (deltaMs / 1000)) % ribSpacing;
    this.scannerPulse += deltaMs * 0.005;
    this.drawRibs();
    this.drawScanner();
  }

  private drawStatic(): void {
    const { beltStartX, beltEndX, beltY, beltHeight } = this.layout;
    const g = this.staticGfx;
    g.clear();

    const w = beltEndX - beltStartX;
    const top = beltY - beltHeight / 2;
    const railH = Math.max(9, beltHeight * 0.1);

    // Support legs beneath conveyor
    const legCount = Math.max(3, Math.floor(w / 240));
    g.fillStyle(0x0f172a, 0.9);
    for (let i = 0; i < legCount; i++) {
      const lx = beltStartX + ((i + 0.5) / legCount) * w;
      g.fillRect(lx - 10, top + beltHeight, 20, 44);
      g.fillStyle(0x273552, 1);
      g.fillRect(lx - 14, top + beltHeight + 36, 28, 8);
      g.fillStyle(0x0f172a, 0.9);
    }

    // Soft belt shadow
    g.fillStyle(0x000000, 0.45);
    g.fillRoundedRect(beltStartX, top + 10, w + 10, beltHeight + 12, 10);

    // Main rubber belt surface
    g.fillStyle(PALETTE.beltBody, 1);
    g.fillRect(beltStartX, top, w, beltHeight);

    // Top & bottom metallic rails
    g.fillStyle(PALETTE.beltRail, 1);
    g.fillRect(beltStartX, top - railH, w + 6, railH);
    g.fillRect(beltStartX, top + beltHeight, w + 6, railH);

    // Rail highlights
    g.fillStyle(PALETTE.beltRailHighlight, 0.75);
    g.fillRect(beltStartX, top - railH + 2, w + 6, 2);
    g.fillRect(beltStartX, top + beltHeight + 1, w + 6, 2);

    // End roller wheel + hazard chute cap
    g.fillStyle(0x334155, 1);
    g.fillCircle(beltEndX, beltY, beltHeight * 0.46);
    g.fillStyle(0x1e293b, 1);
    g.fillCircle(beltEndX, beltY, beltHeight * 0.28);
    g.fillStyle(PALETTE.amber, 0.9);
    g.fillCircle(beltEndX, beltY, beltHeight * 0.1);

    // Hazard stripe vertical drop marker at belt end
    const stripeW = 12;
    const stripeX = beltEndX + 18;
    const stripeH = beltHeight + railH * 2;
    g.fillStyle(0x1e293b, 0.9);
    g.fillRoundedRect(stripeX, top - railH, stripeW, stripeH, 4);
    g.fillStyle(PALETTE.danger, 0.72);
    const step = 18;
    for (let y = top - railH + 4; y < top - railH + stripeH - 6; y += step) {
      g.fillRect(stripeX + 2, y, stripeW - 4, 8);
    }

    // Label above sorting zone
    const zoneStartX = beltStartX + this.layout.beltLength * GAME_CONSTANTS.SORT_ZONE_START;
    const zoneEndX = beltStartX + this.layout.beltLength * GAME_CONSTANTS.SORT_ZONE_END;
    this.labelText.setPosition((zoneStartX + zoneEndX) / 2, top - railH - 8);
    this.labelText.setFontSize(this.layout.isCompact ? '10px' : '11px');
  }

  private drawRibs(): void {
    const { beltStartX, beltEndX, beltY, beltHeight } = this.layout;
    const g = this.ribGfx;
    g.clear();

    const ribSpacing = 38;
    const halfH = beltHeight / 2 - 4;
    g.lineStyle(3, PALETTE.beltRib, 0.9);
    for (let x = beltStartX - ribSpacing + this.ribOffset; x < beltEndX - 12; x += ribSpacing) {
      if (x < beltStartX - 12) continue;
      g.beginPath();
      g.moveTo(x - 10, beltY - halfH);
      g.lineTo(x + 8, beltY);
      g.lineTo(x - 10, beltY + halfH);
      g.strokePath();
    }

    // Subtle directional chevrons along center
    g.lineStyle(2, PALETTE.amber, 0.14);
    for (let x = beltStartX - ribSpacing + this.ribOffset; x < beltEndX - 16; x += ribSpacing * 2) {
      if (x < beltStartX - 12) continue;
      g.beginPath();
      g.moveTo(x - 6, beltY - 12);
      g.lineTo(x + 6, beltY);
      g.lineTo(x - 6, beltY + 12);
      g.strokePath();
    }
  }

  private drawScanner(): void {
    const { beltStartX, beltLength, beltY, beltHeight } = this.layout;
    const g = this.scannerGfx;
    g.clear();
    if (!this.showSortZone) return;

    const zoneStartX = beltStartX + beltLength * GAME_CONSTANTS.SORT_ZONE_START;
    const zoneEndX = beltStartX + beltLength * GAME_CONSTANTS.SORT_ZONE_END;
    const zoneW = zoneEndX - zoneStartX;
    const top = beltY - beltHeight / 2;
    const alpha = 0.08 + Math.sin(this.scannerPulse) * 0.035;

    g.fillStyle(PALETTE.amber, alpha);
    g.fillRect(zoneStartX, top, zoneW, beltHeight);

    g.lineStyle(2, PALETTE.amber, 0.45);
    g.strokeRect(zoneStartX, top, zoneW, beltHeight);
  }

  public getWorldPosition(progress: number): { x: number; y: number } {
    return {
      x: this.layout.beltStartX + progress * this.layout.beltLength,
      y: this.layout.beltY,
    };
  }

  public destroy(): void {
    this.container.destroy(true);
  }
}
