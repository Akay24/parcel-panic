import Phaser from 'phaser';
import {
  GAME_CONSTANTS,
  PACKAGE_META,
  PackageColor,
} from '../config/constants';
import { getTextResolution } from '../utils/helpers';
import { drawCategorySymbol } from './Package';

export interface BinRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class SortingBin {
  public readonly color: PackageColor;
  public slotIndex: number;

  private readonly container: Phaser.GameObjects.Container;
  private readonly bgGfx: Phaser.GameObjects.Graphics;
  private readonly symbolGfx: Phaser.GameObjects.Graphics;
  private readonly labelText: Phaser.GameObjects.Text;
  private readonly keyText: Phaser.GameObjects.Text;
  private readonly hitZone: Phaser.GameObjects.Zone;
  private rect: BinRect;
  private isHovered = false;
  private isPressed = false;
  private isDisabledVisual = false;
  private flashColor: number | null = null;
  private flashAlpha = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    color: PackageColor,
    slotIndex: number,
    rect: BinRect,
    private readonly onSelect: (color: PackageColor) => void
  ) {
    this.color = color;
    this.slotIndex = slotIndex;
    this.rect = rect;

    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    this.container = scene.add.container(cx, cy);

    this.bgGfx = scene.add.graphics();
    this.symbolGfx = scene.add.graphics();

    const meta = PACKAGE_META[color];
    const res = getTextResolution();
    this.labelText = scene.add
      .text(0, 0, meta.label, {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f8fafc',
        letterSpacing: 0.8,
      })
      .setOrigin(0.5)
      .setResolution(res);

    this.keyText = scene.add
      .text(0, 0, meta.keyBind, {
        fontFamily: GAME_CONSTANTS.MONO_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#0b1020',
        backgroundColor: meta.cssLight,
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5)
      .setResolution(res);

    this.hitZone = scene.add
      .zone(0, 0, rect.w, rect.h)
      .setInteractive({ useHandCursor: true });

    this.hitZone.on('pointerover', () => {
      this.isHovered = true;
      this.redraw();
    });
    this.hitZone.on('pointerout', () => {
      this.isHovered = false;
      this.isPressed = false;
      this.redraw();
    });
    this.hitZone.on('pointerdown', () => {
      this.isPressed = true;
      this.redraw();
      this.onSelect(this.color);
    });
    this.hitZone.on('pointerup', () => {
      this.isPressed = false;
      this.redraw();
    });

    this.container.add([this.bgGfx, this.symbolGfx, this.labelText, this.keyText, this.hitZone]);
    this.applyRect(rect, false);
  }

  public getKeyLabel(): string {
    return this.keyText.text;
  }

  public getCenter(): { x: number; y: number } {
    return { x: this.container.x, y: this.container.y };
  }

  public getRect(): BinRect {
    return this.rect;
  }

  public setLocked(locked: boolean): void {
    this.isDisabledVisual = locked;
    this.container.setAlpha(locked ? 0.34 : 1);
    this.redraw();
  }

  public setSlot(slotIndex: number, rect: BinRect, animate = true): void {
    this.slotIndex = slotIndex;
    this.applyRect(rect, animate);
  }

  public applyRect(rect: BinRect, animate: boolean): void {
    this.rect = rect;
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;

    if (animate) {
      this.scene.tweens.add({
        targets: this.container,
        x: cx,
        y: cy,
        duration: 280,
        ease: 'Back.Out',
      });
    } else {
      this.container.setPosition(cx, cy);
    }

    this.hitZone.setSize(rect.w, rect.h);
    const compact = rect.h < 105 || rect.w < 130;
    const symbolR = Math.min(24, Math.max(15, Math.min(rect.w, rect.h) * 0.19));

    this.symbolGfx.clear();
    drawCategorySymbol(
      this.symbolGfx,
      PACKAGE_META[this.color].symbol,
      0,
      -rect.h * 0.15,
      symbolR,
      PACKAGE_META[this.color].lightColor,
      0xffffff
    );

    this.labelText.setText(compact ? PACKAGE_META[this.color].shortLabel : PACKAGE_META[this.color].label);
    this.labelText.setFontSize(`${Math.max(12, Math.min(18, Math.round(rect.h * 0.135)))}px`);
    this.labelText.setPosition(0, rect.h * 0.21);

    this.keyText.setText(String(this.slotIndex + 1));
    this.keyText.setPosition(-rect.w / 2 + 22, -rect.h / 2 + 20);
    this.keyText.setFontSize(`${Math.max(12, Math.min(15, Math.round(rect.h * 0.115)))}px`);

    this.redraw();
  }

  public flash(isSuccess: boolean): void {
    this.flashColor = isSuccess ? 0x22c55e : 0xf43f5e;
    this.flashAlpha = 0.7;

    this.scene.tweens.killTweensOf(this.container);
    this.container.setScale(1);
    this.scene.tweens.add({
      targets: this.container,
      scaleX: isSuccess ? 1.05 : 0.94,
      scaleY: isSuccess ? 1.05 : 0.94,
      duration: 95,
      yoyo: true,
      ease: 'Quad.Out',
    });

    const state = { a: 0.7 };
    this.scene.tweens.add({
      targets: state,
      a: 0,
      duration: 240,
      onUpdate: () => {
        this.flashAlpha = state.a;
        this.redraw();
      },
      onComplete: () => {
        this.flashAlpha = 0;
        this.flashColor = null;
        this.redraw();
      },
    });
  }

  private redraw(): void {
    const g = this.bgGfx;
    g.clear();
    const { w, h } = this.rect;
    const hw = w / 2;
    const hh = h / 2;
    const radius = Math.min(18, Math.max(12, h * 0.14));
    const meta = PACKAGE_META[this.color];
    const yOff = this.isPressed ? 3 : 0;

    // Grounded drop shadow
    g.fillStyle(0x000000, this.isPressed ? 0.28 : 0.52);
    g.fillRoundedRect(-hw, -hh + 8, w, h, radius);

    // 3D arcade bottom lip
    if (!this.isPressed) {
      g.fillStyle(meta.darkColor, 0.85);
      g.fillRoundedRect(-hw, -hh + 4, w, h, radius);
    }

    // Main outer housing
    g.fillStyle(this.isPressed ? meta.darkColor : 0x111a30, 1);
    g.fillRoundedRect(-hw, -hh + yOff, w, h, radius);

    // Subtle colored wash
    const fillAlpha = this.isPressed ? 0.56 : this.isHovered ? 0.3 : 0.2;
    g.fillStyle(meta.color, fillAlpha);
    g.fillRoundedRect(-hw + 2, -hh + yOff + 2, w - 4, h - 4, radius - 1);

    // Glossy upper sheen
    g.fillStyle(0xffffff, this.isHovered ? 0.12 : 0.06);
    g.fillRoundedRect(-hw + 5, -hh + yOff + 4, w - 10, h * 0.34, radius * 0.75);

    // Recessed chute slot bar along top edge
    g.fillStyle(0x060a14, 0.72);
    g.fillRoundedRect(-hw + 12, -hh + yOff + 5, w - 24, Math.max(8, h * 0.075), 4);
    g.fillStyle(meta.color, 0.96);
    g.fillRoundedRect(-hw + 14, -hh + yOff + 7, w - 28, Math.max(4, h * 0.045), 3);

    // Metallic corner rivets
    const rx = hw - 12;
    const ry = hh - 12;
    g.fillStyle(0x94a3b8, 0.45);
    g.fillCircle(rx, -ry + yOff, 2.2);
    g.fillCircle(-rx, ry + yOff, 2.2);
    g.fillCircle(rx, ry + yOff, 2.2);

    // Crisp outer border
    g.lineStyle(
      this.isHovered || this.isPressed ? 3.5 : 2.5,
      this.isDisabledVisual ? 0x334155 : this.isHovered ? 0xffffff : meta.color,
      this.isHovered ? 0.98 : 0.88
    );
    g.strokeRoundedRect(-hw, -hh + yOff, w, h, radius);

    // Flash overlay
    if (this.flashColor !== null && this.flashAlpha > 0) {
      g.fillStyle(this.flashColor, this.flashAlpha);
      g.fillRoundedRect(-hw, -hh + yOff, w, h, radius);
    }
  }

  public destroy(): void {
    this.container.destroy(true);
  }
}
