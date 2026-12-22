import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import {
  GAME_CONSTANTS,
  GameState,
  MistakeReason,
  PACKAGE_COLORS,
  PACKAGE_META,
  PALETTE,
  PackageColor,
  SCENES,
  canTransitionState,
} from '../config/constants';
import { ResponsiveLayout, computeLayout } from '../config/gameConfig';
import { Conveyor } from '../entities/Conveyor';
import { PackageEntity } from '../entities/Package';
import { SortingBin } from '../entities/SortingBin';
import { InputManager } from '../input/InputManager';
import { platformAdapter } from '../platform';
import { saveManager } from '../storage/SaveManager';
import { ComboSystem } from '../systems/ComboSystem';
import { DifficultySystem } from '../systems/DifficultySystem';
import { PackageSpawner } from '../systems/PackageSpawner';
import { ProgressionSystem } from '../systems/ProgressionSystem';
import { ScoringSystem } from '../systems/ScoringSystem';
import { SortingSystem } from '../systems/SortingSystem';
import { HUD } from '../ui/HUD';
import { GameOverStats } from '../ui/GameOverUI';
import { drawWarehouseBackdrop } from '../ui/MainMenu';
import { shuffleArray } from '../utils/helpers';

export class GameScene extends Phaser.Scene {
  private gameState: GameState = 'MENU';
  private layout!: ResponsiveLayout;

  private bgGfx!: Phaser.GameObjects.Graphics;
  private conveyor!: Conveyor;
  private hud!: HUD;
  private bins: Map<PackageColor, SortingBin> = new Map();
  private packages: PackageEntity[] = [];
  private inputManager!: InputManager;
  private bannerText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private ruleShiftBadge!: Phaser.GameObjects.Text;

  private readonly comboSystem = new ComboSystem();
  private readonly scoringSystem = new ScoringSystem();
  private readonly difficultySystem = new DifficultySystem();
  private readonly progressionSystem = new ProgressionSystem();
  private readonly sortingSystem = new SortingSystem();
  private readonly spawner = new PackageSpawner();

  private ruleShiftRemainingMs = 0;
  private slotOrder: PackageColor[] = [...PACKAGE_COLORS];
  private resizeHandler!: (size: Phaser.Structs.Size) => void;
  private bannerTween: Phaser.Tweens.Tween | null = null;
  private pausedByUser = false;
  private pausedBySystem = false;

  constructor() {
    super(SCENES.GAME);
  }

  public create(): void {
    this.gameState = 'MENU';
    this.transitionTo('PLAYING');

    this.comboSystem.reset();
    this.scoringSystem.reset();
    this.difficultySystem.reset();
    this.progressionSystem.reset();
    this.spawner.reset(250);
    this.ruleShiftRemainingMs = 0;
    this.slotOrder = [...PACKAGE_COLORS];
    this.pausedByUser = false;
    this.packages = [];
    this.bins.clear();

    this.layout = computeLayout(this.scale.width, this.scale.height);

    // Background
    this.bgGfx = this.add.graphics().setDepth(0);
    drawWarehouseBackdrop(this.bgGfx, this.layout.width, this.layout.height);

    // Conveyor
    this.conveyor = new Conveyor(this, this.layout);
    this.conveyor.getContainer().setDepth(5);

    // Sorting bins
    PACKAGE_COLORS.forEach((color, idx) => {
      const bin = new SortingBin(this, color, idx, this.layout.binRects[idx], (selected) => {
        this.handleSortInput(selected);
      });
      this.bins.set(color, bin);
    });
    this.refreshBinLocks();

    // HUD
    this.hud = new HUD(
      this,
      this.layout,
      {
        onPause: () => this.togglePause(),
        onMuteToggle: () => this.handleMuteToggle(),
      },
      audioManager.isMuted()
    );
    this.updateHUD();

    // Center feedback banner
    this.bannerText = this.add
      .text(this.layout.width / 2, this.layout.beltY - this.layout.beltHeight * 0.92, '', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: this.layout.isCompact ? '18px' : '24px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: 'rgba(15, 23, 42, 0.86)',
        padding: { x: 16, y: 6 },
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(40);

    // Subtle control hint above bins
    this.hintText = this.add
      .text(
        this.layout.width / 2,
        this.layout.binRects[0].y - (this.layout.isPortrait ? 18 : 22),
        this.layout.isPortrait
          ? 'Tap the matching bin for the highlighted parcel'
          : 'Press 1–4 or click the matching bin for the highlighted parcel',
        {
          fontFamily: GAME_CONSTANTS.FONT_FAMILY,
          fontSize: this.layout.isCompact ? '11px' : '13px',
          color: PALETTE.textMuted,
        }
      )
      .setOrigin(0.5)
      .setDepth(15);

    this.ruleShiftBadge = this.add
      .text(this.layout.width / 2, this.layout.hudHeight + 22, '', {
        fontFamily: GAME_CONSTANTS.MONO_FAMILY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f5d0fe',
        backgroundColor: '#6b21a8',
        padding: { x: 12, y: 4 },
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(45);

    // Keyboard input manager (keys 1-4 always map to live visual slot order)
    this.inputManager = new InputManager(this, {
      onSortSlot: (slotIndex) => {
        const mappedColor = this.slotOrder[slotIndex];
        if (mappedColor) {
          this.handleSortInput(mappedColor);
        }
      },
      onPauseToggle: () => this.togglePause(),
      onMuteToggle: () => this.handleMuteToggle(),
    });

    // Audio start (respects autoplay unlock)
    audioManager.unlock();
    audioManager.startMusic();
    platformAdapter.reportGameStart();
    platformAdapter.reportScore(0);
    platformAdapter.reportLevel(1);

    // Spawn first parcel immediately so play starts briskly
    this.spawnPackage(true);
    this.showBanner('PHASE 1 · TRAINING', '#86efac');

    // Resize listener
    this.resizeHandler = (size) => {
      this.handleResize(size.width, size.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Clean shutdown
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.resizeHandler);
      this.inputManager.destroy();
      this.conveyor.destroy();
      this.hud.destroy();
      this.bins.forEach((b) => b.destroy());
      this.bins.clear();
      this.packages.forEach((p) => {
        if (p.active) p.destroy();
      });
      this.packages = [];
      this.bannerTween?.stop();
    });

    this.publishDebugState();
  }

  private transitionTo(next: GameState): void {
    if (!canTransitionState(this.gameState, next)) return;
    this.gameState = next;
    this.publishDebugState();
  }

  private handleResize(width: number, height: number): void {
    if (this.gameState === 'GAME_OVER') return;
    this.layout = computeLayout(width, height);
    drawWarehouseBackdrop(this.bgGfx, this.layout.width, this.layout.height);
    this.conveyor.updateLayout(this.layout);
    this.hud.updateLayout(this.layout);

    this.slotOrder.forEach((color, idx) => {
      const bin = this.bins.get(color);
      bin?.setSlot(idx, this.layout.binRects[idx], false);
    });

    this.packages.forEach((pkg) => {
      pkg.setBoxSize(this.layout.packageSize);
      const pos = this.conveyor.getWorldPosition(pkg.progress);
      pkg.setPosition(pos.x, pos.y);
    });

    this.bannerText.setPosition(width / 2, this.layout.beltY - this.layout.beltHeight * 0.92);
    this.hintText.setPosition(width / 2, this.layout.binRects[0].y - (this.layout.isPortrait ? 18 : 22));
    this.ruleShiftBadge.setPosition(width / 2, this.layout.hudHeight + 22);
  }

  private togglePause(): void {
    if (this.gameState === 'PLAYING') {
      this.pausedByUser = true;
      this.transitionTo('PAUSED');
      audioManager.stopMusic();
      this.scene.pause();
      this.scene.launch(SCENES.PAUSE);
    }
  }

  public resumeFromPause(): void {
    if (this.gameState !== 'PAUSED' && !this.pausedByUser) return;
    this.pausedByUser = false;
    this.transitionTo('PLAYING');
    audioManager.startMusic();
    this.scene.resume();
    this.publishDebugState();
  }

  public isSystemPaused(): boolean {
    return this.pausedBySystem;
  }

  public pauseBySystem(): void {
    if (this.gameState !== 'PLAYING' || this.pausedBySystem) return;
    this.pausedBySystem = true;
    this.scene.pause();
  }

  public resumeBySystem(): void {
    if (!this.pausedBySystem) return;
    this.pausedBySystem = false;
    if (!this.pausedByUser && this.gameState === 'PLAYING') {
      this.scene.resume();
    }
  }

  public syncMuteUI(): void {
    this.hud.setMuted(audioManager.isMuted());
  }

  private handleMuteToggle(): void {
    audioManager.unlock();
    const muted = audioManager.toggleMute();
    this.hud.setMuted(muted);
  }

  private refreshBinLocks(): void {
    const phaseCfg = this.difficultySystem.getPhaseConfig(this.progressionSystem.getSortedCount());
    const allowed = new Set(phaseCfg.availableColors);
    this.bins.forEach((bin, color) => {
      bin.setLocked(!allowed.has(color));
    });
  }

  private spawnPackage(immediate = false): void {
    const sorted = this.progressionSystem.getSortedCount();
    const phaseCfg = this.difficultySystem.getPhaseConfig(sorted);
    const spec = immediate ? this.spawner.createImmediate(phaseCfg) : null;
    if (!spec) return;

    const startPos = this.conveyor.getWorldPosition(0.06);
    const pkg = new PackageEntity(
      this,
      spec.id,
      spec.color,
      spec.specialType,
      spec.tapsRequired,
      this.layout.packageSize,
      startPos.x,
      startPos.y
    );
    pkg.progress = 0.06;
    pkg.setDepth(20);
    this.packages.push(pkg);
    audioManager.playSpawn();
  }

  private handleSortInput(chosenColor: PackageColor): void {
    if (this.gameState !== 'PLAYING') return;
    audioManager.unlock();

    const outcome = this.sortingSystem.evaluateSort(this.packages, chosenColor);
    const bin = this.bins.get(chosenColor);

    if (outcome.type === 'NONE') {
      return;
    }

    if (outcome.type === 'FRAGILE_TAP') {
      const pkg = outcome.pkg as PackageEntity;
      pkg.notifyFragileHit();
      bin?.flash(true);
      audioManager.playFragileTap();
      this.spawnPopup(pkg.x, pkg.y - 36, 'GENTLY... ×1 LEFT', '#fda4af');
      this.emitBurst(pkg.x, pkg.y, 0xfda4af, 6);
      this.publishDebugState();
      return;
    }

    if (outcome.type === 'CORRECT') {
      const pkg = outcome.pkg as PackageEntity;
      const combo = this.comboSystem.registerCorrect();
      const scoreRes = this.scoringSystem.awardDelivery(
        combo.multiplier,
        pkg.specialType,
        pkg.progress,
        combo.streak
      );
      const sortedTotal = this.progressionSystem.recordSorted();

      if (scoreRes.healsMistake && this.progressionSystem.healMistake()) {
        this.spawnPopup(pkg.x, pkg.y - 68, '+1 LIFE RESTORED', '#67e8f9');
      }

      const { config, phaseChanged } = this.difficultySystem.update(sortedTotal);
      if (phaseChanged) {
        audioManager.playPhaseUp();
        this.showBanner(`PHASE ${config.phase} · ${config.name}`, '#fcd34d');
        this.refreshBinLocks();
        platformAdapter.reportLevel(config.phase);
        platformAdapter.reportHappyMoment('phase_up');
      }

      platformAdapter.reportScore(scoreRes.totalScore);

      if (combo.leveledUp) {
        audioManager.playComboMilestone();
        this.hud.pulseCombo();
        this.spawnPopup(pkg.x, pkg.y - 54, `COMBO ×${combo.multiplier}!`, '#fcd34d');
      } else {
        audioManager.playCorrect(combo.multiplier, pkg.specialType !== 'none');
      }

      if (outcome.triggersRuleShift) {
        this.triggerRuleShift();
      }

      bin?.flash(true);
      const targetPos = bin ? bin.getCenter() : { x: this.layout.width / 2, y: this.layout.height - 60 };
      const popupTag = scoreRes.isFastBonus ? ' FAST!' : scoreRes.isStreakBonus ? ' BONUS!' : '';
      this.spawnPopup(pkg.x, pkg.y - 28, `+${scoreRes.pointsEarned}${popupTag}`, '#86efac');
      this.emitBurst(pkg.x, pkg.y, PACKAGE_META[pkg.color].lightColor, 14);
      this.emitRoutingBeam(pkg.x, pkg.y, targetPos.x, targetPos.y, PACKAGE_META[pkg.color].lightColor);
      this.emitShockwave(pkg.x, pkg.y, PACKAGE_META[pkg.color].lightColor);

      this.removePackageRef(pkg);
      pkg.animateToBin(targetPos.x, targetPos.y, () => {});
      this.updateHUD();
      this.publishDebugState();
      return;
    }

    if (outcome.type === 'WRONG') {
      const pkg = outcome.pkg as PackageEntity;
      this.comboSystem.breakCombo();
      this.scoringSystem.applyPenalty();
      bin?.flash(false);
      this.emitBurst(pkg.x, pkg.y, PALETTE.danger, 14);
      this.spawnPopup(pkg.x, pkg.y - 30, 'WRONG BIN!', '#fda4af');
      this.cameras.main.shake(150, 0.008);
      audioManager.playMistake();

      this.removePackageRef(pkg);
      pkg.animateWrong(() => {});
      this.registerMistake('WRONG_BIN');
    }
  }

  private triggerRuleShift(): void {
    this.ruleShiftRemainingMs = GAME_CONSTANTS.RULE_SHIFT_DURATION_MS;
    audioManager.playRuleShift();
    this.showBanner('RULE SHIFT! BINS SWAPPED', '#e879f9');

    // Shuffle slot order while ensuring it actually changes
    let nextOrder = shuffleArray(PACKAGE_COLORS);
    if (nextOrder.every((c, i) => c === this.slotOrder[i])) {
      nextOrder = [this.slotOrder[1], this.slotOrder[0], this.slotOrder[3], this.slotOrder[2]];
    }
    this.slotOrder = nextOrder;
    this.slotOrder.forEach((color, idx) => {
      this.bins.get(color)?.setSlot(idx, this.layout.binRects[idx], true);
    });
  }

  private restoreStandardBins(): void {
    this.slotOrder = [...PACKAGE_COLORS];
    this.slotOrder.forEach((color, idx) => {
      this.bins.get(color)?.setSlot(idx, this.layout.binRects[idx], true);
    });
    this.ruleShiftBadge.setAlpha(0);
    this.showBanner('BINS RESTORED', '#93c5fd');
  }

  private registerMistake(reason: MistakeReason): void {
    const result = this.progressionSystem.recordMistake(reason);
    this.updateHUD();
    this.publishDebugState();

    if (result.isGameOver) {
      this.triggerGameOver(reason);
    }
  }

  private triggerGameOver(reason: MistakeReason): void {
    if (this.gameState === 'GAME_OVER') return;
    this.transitionTo('GAME_OVER');
    audioManager.stopMusic();
    audioManager.playGameOver();

    const finalScore = this.scoringSystem.getScore();
    const highestCombo = this.comboSystem.getHighestMultiplier();
    const sortedCount = this.progressionSystem.getSortedCount();
    const isNewBest = saveManager.recordRun(finalScore, highestCombo, sortedCount);
    platformAdapter.reportScore(finalScore);
    if (isNewBest && finalScore > 0) {
      platformAdapter.reportHappyMoment('high_score');
    }

    const stats: GameOverStats = {
      score: finalScore,
      bestScore: saveManager.getBestScore(),
      isNewBest,
      highestCombo,
      sortedCount,
      mistakes: this.progressionSystem.getMistakes(),
      reason,
    };

    this.time.delayedCall(340, () => {
      this.scene.launch(SCENES.GAME_OVER, stats);
    });
  }

  private removePackageRef(pkg: PackageEntity): void {
    const idx = this.packages.indexOf(pkg);
    if (idx !== -1) {
      this.packages.splice(idx, 1);
    }
  }

  private emitBurst(x: number, y: number, tint: number, count: number): void {
    const emitter = this.add.particles(x, y, 'spark', {
      speed: { min: 70, max: 230 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.78, end: 0 },
      alpha: { start: 0.95, end: 0 },
      lifespan: 380,
      quantity: count,
      tint,
      emitting: false,
    });
    emitter.setDepth(35);
    emitter.explode(count);
    this.time.delayedCall(420, () => emitter.destroy());
  }

  private emitRoutingBeam(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color: number
  ): void {
    const g = this.add.graphics().setDepth(18);
    g.lineStyle(5, color, 0.7);
    g.lineBetween(fromX, fromY, toX, toY);
    g.lineStyle(2, 0xffffff, 0.9);
    g.lineBetween(fromX, fromY, toX, toY);
    this.tweens.add({
      targets: g,
      alpha: 0,
      duration: 240,
      ease: 'Quad.Out',
      onComplete: () => g.destroy(),
    });
  }

  private emitShockwave(x: number, y: number, color: number): void {
    const ring = this.add.graphics().setDepth(19);
    ring.setPosition(x, y);
    const state = { r: 16, a: 0.85 };
    this.tweens.add({
      targets: state,
      r: 72,
      a: 0,
      duration: 280,
      ease: 'Cubic.Out',
      onUpdate: () => {
        ring.clear();
        ring.lineStyle(3.5, color, state.a);
        ring.strokeCircle(0, 0, state.r);
      },
      onComplete: () => ring.destroy(),
    });
  }

  private spawnPopup(x: number, y: number, text: string, color: string): void {
    const popup = this.add
      .text(x, y, text, {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '18px',
        fontStyle: 'bold',
        color,
      })
      .setOrigin(0.5)
      .setDepth(45);
    popup.setShadow(0, 2, '#020617', 6, false, true);

    this.tweens.add({
      targets: popup,
      y: y - 46,
      alpha: 0,
      duration: 680,
      ease: 'Cubic.Out',
      onComplete: () => popup.destroy(),
    });
  }

  private showBanner(text: string, color: string): void {
    this.bannerTween?.stop();
    this.bannerText.setText(text).setColor(color).setAlpha(0).setScale(0.92);
    this.bannerTween = this.tweens.add({
      targets: this.bannerText,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 180,
      ease: 'Back.Out',
      hold: 1150,
      yoyo: true,
    });
  }

  private updateHUD(): void {
    const score = this.scoringSystem.getScore();
    const best = Math.max(saveManager.getBestScore(), score);
    this.hud.updateStats(
      score,
      best,
      this.comboSystem.getMultiplier(),
      this.difficultySystem.getCurrentPhase(),
      this.progressionSystem.getMistakes(),
      this.progressionSystem.getMaxMistakes()
    );
  }

  private publishDebugState(): void {
    const target = this.sortingSystem.getTargetPackage(this.packages);
    const binKeyMap: Record<string, string> = {};
    this.slotOrder.forEach((color, idx) => {
      binKeyMap[color] = this.bins.get(color)?.getKeyLabel() ?? String(idx + 1);
    });

    (window as unknown as Record<string, unknown>).__PARCEL_PANIC__ = {
      state: this.gameState,
      score: this.scoringSystem.getScore(),
      bestScore: Math.max(saveManager.getBestScore(), this.scoringSystem.getScore()),
      comboMultiplier: this.comboSystem.getMultiplier(),
      streak: this.comboSystem.getStreak(),
      sortedCount: this.progressionSystem.getSortedCount(),
      mistakes: this.progressionSystem.getMistakes(),
      maxMistakes: this.progressionSystem.getMaxMistakes(),
      phase: this.difficultySystem.getCurrentPhase(),
      activePackages: this.packages.length,
      targetColor: target?.color ?? null,
      targetSpecial: target?.specialType ?? null,
      targetTapsRemaining: target?.tapsRemaining ?? 0,
      muted: audioManager.isMuted(),
      ruleShiftActive: this.ruleShiftRemainingMs > 0,
      slotOrder: [...this.slotOrder],
      binKeyMap,
      platform: platformAdapter.name,
      platformAvailable: platformAdapter.isAvailable,
    };

    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__PARCEL_PANIC_TEST__ = {
        triggerRuleShift: () => this.triggerRuleShift(),
      };
    }
  }

  public update(_time: number, delta: number): void {
    if (this.gameState !== 'PLAYING') return;

    const dt = Math.min(50, delta);
    const sorted = this.progressionSystem.getSortedCount();
    const speedFraction = this.difficultySystem.getBeltSpeedFraction(sorted);
    const spawnIntervalMs = this.difficultySystem.getSpawnIntervalMs(sorted);
    const phaseCfg = this.difficultySystem.getPhaseConfig(sorted);

    // Conveyor animation
    this.conveyor.update(dt, speedFraction);

    // Rule shift countdown
    if (this.ruleShiftRemainingMs > 0) {
      this.ruleShiftRemainingMs = Math.max(0, this.ruleShiftRemainingMs - dt);
      const sec = (this.ruleShiftRemainingMs / 1000).toFixed(1);
      this.ruleShiftBadge.setText(`RULE SHIFT · ${sec}s`).setAlpha(1);
      if (this.ruleShiftRemainingMs === 0) {
        this.restoreStandardBins();
      }
    }

    // Spawn timer
    const spec = this.spawner.tick(
      dt,
      spawnIntervalMs,
      phaseCfg,
      this.packages.length,
      GAME_CONSTANTS.MAX_ACTIVE_PACKAGES
    );
    if (spec) {
      const startPos = this.conveyor.getWorldPosition(0.06);
      const pkg = new PackageEntity(
        this,
        spec.id,
        spec.color,
        spec.specialType,
        spec.tapsRequired,
        this.layout.packageSize,
        startPos.x,
        startPos.y
      );
      pkg.progress = 0.06;
      pkg.setDepth(20);
      this.packages.push(pkg);
      audioManager.playSpawn();
    }

    // Move packages and detect missed deliveries
    const missed: PackageEntity[] = [];
    for (const pkg of this.packages) {
      if (pkg.processed) continue;
      pkg.progress += speedFraction * (dt / 1000);
      const pos = this.conveyor.getWorldPosition(pkg.progress);
      // Subtle tactile belt-rib bounce as parcels roll forward
      const bobY = Math.sin(pkg.progress * 32) * 1.4;
      pkg.setPosition(pos.x, pos.y + bobY);
      pkg.tickVisual(dt);

      if (pkg.progress >= 1.0) {
        pkg.processed = true;
        missed.push(pkg);
      }
    }

    for (const pkg of missed) {
      this.comboSystem.breakCombo();
      const reason: MistakeReason =
        pkg.specialType === 'fragile' ? 'FRAGILE_DROPPED' : 'MISSED';
      this.spawnPopup(pkg.x - 16, pkg.y - 30, 'MISSED!', '#fda4af');
      this.cameras.main.shake(170, 0.009);
      audioManager.playMistake();
      this.removePackageRef(pkg);
      pkg.animateMissed(() => {});
      this.registerMistake(reason);
      if (this.gameState !== 'PLAYING') break;
    }

    // Highlight front-most active package
    const target = this.sortingSystem.getTargetPackage(this.packages);
    for (const pkg of this.packages) {
      pkg.setTarget(target?.id === pkg.id);
    }

    this.publishDebugState();
  }
}
