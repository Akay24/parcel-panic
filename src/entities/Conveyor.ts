import Phaser from 'phaser';
import { GAME_CONSTANTS, PALETTE } from '../config/constants';
import { ResponsiveLayout } from '../config/gameConfig';
import { getTextResolution } from '../utils/helpers';

/**
 * High-detail animated industrial conveyor belt with riveted steel rails,
 * rotating spoked end roller, glowing overhead scanner arch, and moving rubber ribs.
 */
export class Conveyor {
  private readonly container: Phaser.GameObjects.Container;
  private readonly staticGfx: Phaser.GameObjects.Graphics;
  private readonly ribGfx: Phaser.GameObjects.Graphics;
  private readonly rollerGfx: Phaser.GameObjects.Graphics;
  private readonly scannerGfx: Phaser.GameObjects.Graphics;
  private readonly labelText: Phaser.GameObjects.Text;
  private layout: ResponsiveLayout;
  private ribOffset = 0;
  private rollerAngle = 0;
  private scannerPulse = 0;
  private readonly showSortZone: boolean;

  constructor(scene: Phaser.Scene, layout: ResponsiveLayout, showSortZone = true) {
    this.layout = layout;
    this.showSortZone = showSortZone;
    this.container = scene.add.container(0, 0);
    this.staticGfx = scene.add.graphics();
    this.ribGfx = scene.add.graphics();
    this.rollerGfx = scene.add.graphics();
    this.scannerGfx = scene.add.graphics();
    this.labelText = scene.add
      .text(0, 0, 'SORT ZONE', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fef08a',
        letterSpacing: 2.5,
      })
      .setOrigin(0.5, 1)
      .setResolution(getTextResolution())
      .setAlpha(showSortZone ? 0.92 : 0);

    this.container.add([this.staticGfx, this.ribGfx, this.rollerGfx, this.scannerGfx, this.labelText]);
    this.drawStatic();
    this.drawRibs();
    this.drawRoller();
  }

  public getContainer(): Phaser.GameObjects.Container {
    return this.container;
  }

  public updateLayout(layout: ResponsiveLayout): void {
    this.layout = layout;
    this.drawStatic();
    this.drawRibs();
    this.drawRoller();
  }

  public update(deltaMs: number, speedFraction: number): void {
    const pxPerSec = speedFraction * this.layout.beltLength;
    const ribSpacing = 38;
    const deltaPx = pxPerSec * (deltaMs / 1000);
    this.ribOffset = (this.ribOffset + deltaPx) % ribSpacing;
    this.rollerAngle += deltaPx / Math.max(18, this.layout.beltHeight * 0.42);
    this.scannerPulse += deltaMs * 0.0055;
    this.drawRibs();
    this.drawRoller();
    this.drawScanner();
  }

  private drawStatic(): void {
    const { beltStartX, beltEndX, beltY, beltHeight } = this.layout;
    const g = this.staticGfx;
    g.clear();

    const w = beltEndX - beltStartX;
    const top = beltY - beltHeight / 2;
    const railH = Math.max(11, beltHeight * 0.11);

    // Support legs with cross-bracing shadows
    const legCount = Math.max(3, Math.floor(w / 240));
    for (let i = 0; i < legCount; i++) {
      const lx = beltStartX + ((i + 0.5) / legCount) * w;
      g.fillStyle(0x090f1d, 0.95);
      g.fillRect(lx - 11, top + beltHeight, 22, 48);
      g.fillStyle(0x1e2c48, 0.9);
      g.fillRect(lx - 7, top + beltHeight, 6, 42);
      g.fillStyle(0x334669, 1);
      g.fillRoundedRect(lx - 17, top + beltHeight + 40, 34, 9, 3);
    }

    // Soft grounded contact shadow
    g.fillStyle(0x000000, 0.52);
    g.fillRoundedRect(beltStartX, top + 12, w + 14, beltHeight + 16, 12);

    // Main dark rubber belt surface with subtle depth groove
    g.fillStyle(0x171e2d, 1);
    g.fillRect(beltStartX, top, w, beltHeight);
    g.fillStyle(0x212a3d, 0.55);
    g.fillRect(beltStartX, top + 8, w, beltHeight - 16);
    g.fillStyle(0x0e1421, 0.6);
    g.fillRect(beltStartX, top, w, 6);
    g.fillRect(beltStartX, top + beltHeight - 6, w, 6);

    // Top & bottom beveled steel rails
    g.fillStyle(0x2e3e5c, 1);
    g.fillRect(beltStartX, top - railH, w + 8, railH);
    g.fillRect(beltStartX, top + beltHeight, w + 8, railH);

    // Specular rail lips
    g.fillStyle(0x7c95c2, 0.72);
    g.fillRect(beltStartX, top - railH + 1.5, w + 8, 2.5);
    g.fillRect(beltStartX, top + beltHeight + 1.5, w + 8, 2);
    g.fillStyle(0x162033, 0.8);
    g.fillRect(beltStartX, top - 2, w + 8, 2);
    g.fillRect(beltStartX, top + beltHeight + railH - 2, w + 8, 2);

    // Industrial rivets along rails
    const rivetGap = 48;
    for (let x = Math.max(12, beltStartX + 24); x < beltEndX - 10; x += rivetGap) {
      g.fillStyle(0x94a3b8, 0.48);
      g.fillCircle(x, top - railH / 2 + 1, 2);
      g.fillCircle(x, top + beltHeight + railH / 2, 2);
    }

    // Hazard stripe vertical drop bumper at chute end
    const stripeW = 14;
    const stripeX = beltEndX + 22;
    const stripeH = beltHeight + railH * 2;
    g.fillStyle(0x0f172a, 0.96);
    g.fillRoundedRect(stripeX, top - railH, stripeW, stripeH, 4);
    g.fillStyle(PALETTE.danger, 0.82);
    for (let y = top - railH + 5; y < top - railH + stripeH - 6; y += 18) {
      g.fillRect(stripeX + 2, y, stripeW - 4, 8);
    }
    g.lineStyle(1.5, 0x475569, 0.8);
    g.strokeRoundedRect(stripeX, top - railH, stripeW, stripeH, 4);

    // Label above sorting zone
    const zoneStartX = beltStartX + this.layout.beltLength * GAME_CONSTANTS.SORT_ZONE_START;
    const zoneEndX = beltStartX + this.layout.beltLength * GAME_CONSTANTS.SORT_ZONE_END;
    this.labelText.setPosition((zoneStartX + zoneEndX) / 2, top - railH - 10);
    this.labelText.setFontSize(this.layout.isCompact ? '10px' : '11px');
  }

  private drawRibs(): void {
    const { beltStartX, beltEndX, beltY, beltHeight } = this.layout;
    const g = this.ribGfx;
    g.clear();

    const ribSpacing = 38;
    const halfH = beltHeight / 2 - 5;
    for (let x = beltStartX - ribSpacing + this.ribOffset; x < beltEndX - 10; x += ribSpacing) {
      if (x < beltStartX - 12) continue;
      // Dark recess line
      g.lineStyle(3.5, 0x0f1522, 0.85);
      g.beginPath();
      g.moveTo(x - 10, beltY - halfH);
      g.lineTo(x + 9, beltY);
      g.lineTo(x - 10, beltY + halfH);
      g.strokePath();

      // Highlight rib bevel
      g.lineStyle(1.5, 0x3f4e6e, 0.85);
      g.beginPath();
      g.moveTo(x - 8, beltY - halfH);
      g.lineTo(x + 11, beltY);
      g.lineTo(x - 8, beltY + halfH);
      g.strokePath();
    }

    // Subtle amber directional chevrons
    g.lineStyle(2, PALETTE.amber, 0.16);
    for (let x = beltStartX - ribSpacing + this.ribOffset; x < beltEndX - 16; x += ribSpacing * 2) {
      if (x < beltStartX - 12) continue;
      g.beginPath();
      g.moveTo(x - 6, beltY - 13);
      g.lineTo(x + 7, beltY);
      g.lineTo(x - 6, beltY + 13);
      g.strokePath();
    }
  }

  private drawRoller(): void {
    const { beltEndX, beltY, beltHeight } = this.layout;
    const g = this.rollerGfx;
    g.clear();
    const r = beltHeight * 0.45;

    // Outer steel rim
    g.fillStyle(0x334155, 1);
    g.fillCircle(beltEndX, beltY, r);
    g.lineStyle(2.5, 0x94a3b8, 0.55);
    g.strokeCircle(beltEndX, beltY, r - 1);

    // Recessed drum
    g.fillStyle(0x162033, 1);
    g.fillCircle(beltEndX, beltY, r * 0.72);

    // Rotating spokes
    g.lineStyle(3, 0x475569, 0.9);
    for (let i = 0; i < 4; i++) {
      const a = this.rollerAngle + (i * Math.PI) / 2;
      g.lineBetween(
        beltEndX + Math.cos(a) * r * 0.18,
        beltY + Math.sin(a) * r * 0.18,
        beltEndX + Math.cos(a) * r * 0.68,
        beltY + Math.sin(a) * r * 0.68
      );
    }

    // Center amber axle cap
    g.fillStyle(PALETTE.amber, 1);
    g.fillCircle(beltEndX, beltY, r * 0.24);
    g.fillStyle(0xfef3c7, 0.75);
    g.fillCircle(beltEndX - 2, beltY - 2, r * 0.08);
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
    const pulse = 0.5 + Math.sin(this.scannerPulse) * 0.5;

    // Warm translucent amber wash
    g.fillStyle(PALETTE.amber, 0.065 + pulse * 0.045);
    g.fillRect(zoneStartX, top, zoneW, beltHeight);

    // Outer crisp zone frame
    g.lineStyle(2, PALETTE.amberLight, 0.45 + pulse * 0.3);
    g.strokeRect(zoneStartX, top, zoneW, beltHeight);

    // Corner L-brackets
    const len = 14;
    g.lineStyle(3.5, 0xfef08a, 0.9);
    const drawCorner = (cx: number, cy: number, dx: number, dy: number) => {
      g.lineBetween(cx, cy, cx + len * dx, cy);
      g.lineBetween(cx, cy, cx, cy + len * dy);
    };
    drawCorner(zoneStartX, top, 1, 1);
    drawCorner(zoneEndX, top, -1, 1);
    drawCorner(zoneStartX, top + beltHeight, 1, -1);
    drawCorner(zoneEndX, top + beltHeight, -1, -1);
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
