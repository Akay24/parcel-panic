import { saveManager } from '../storage/SaveManager';
import { clamp } from '../utils/helpers';

/**
 * Synthesized Web Audio sound manager — zero external copyrighted audio files,
 * instant load, autoplay-safe, with mute and volume persistence.
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicPlaying = false;
  private muted: boolean;
  private systemPaused = false;
  private musicMuted: boolean;
  private volume: number;

  constructor() {
    const data = saveManager.getData();
    this.muted = data.muted;
    this.musicMuted = data.musicMuted;
    this.volume = data.volume;
  }

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();

        this.sfxGain.connect(this.masterGain);
        this.musicGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this.applyGains();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    } catch {
      // Gracefully ignore audio errors in restricted environments.
    }
  }

  private applyGains(): void {
    if (!this.masterGain || !this.sfxGain || !this.musicGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const effectivelyMuted = this.muted || this.systemPaused;
    this.masterGain.gain.setTargetAtTime(effectivelyMuted ? 0 : this.volume, now, 0.02);
    this.sfxGain.gain.setTargetAtTime(0.85, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicMuted ? 0 : 0.22, now, 0.04);
  }

  /**
   * Temporary platform/ad/tab mute that does NOT overwrite the user's saved mute preference.
   */
  public setSystemPaused(paused: boolean): void {
    this.systemPaused = paused;
    this.applyGains();
    if (this.ctx) {
      if (paused && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      } else if (!paused && this.ctx.state === 'suspended' && !this.muted) {
        void this.ctx.resume().catch(() => {});
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    saveManager.setMuted(this.muted);
    this.applyGains();
    if (!this.muted) this.playUiClick();
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    saveManager.setMuted(muted);
    this.applyGains();
  }

  public toggleMusic(): boolean {
    this.musicMuted = !this.musicMuted;
    saveManager.setMusicMuted(this.musicMuted);
    this.applyGains();
    return this.musicMuted;
  }

  public setVolume(vol: number): void {
    this.volume = clamp(vol, 0, 1);
    saveManager.setVolume(this.volume);
    this.applyGains();
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    target: 'sfx' | 'music' = 'sfx',
    delay = 0
  ): void {
    if (!this.ctx || !this.sfxGain || !this.musicGain || this.muted) return;
    if (this.ctx.state !== 'running') return;
    if (target === 'music' && this.musicMuted) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.015, duration * 0.2));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(target === 'sfx' ? this.sfxGain : this.musicGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playUiClick(): void {
    this.playTone(540, 680, 0.06, 'triangle', 0.16);
  }

  public playSpawn(): void {
    this.playTone(170, 220, 0.055, 'sine', 0.07);
  }

  public playFragileTap(): void {
    this.playTone(620, 740, 0.07, 'sine', 0.16);
    this.playTone(920, 1080, 0.05, 'triangle', 0.08, 'sfx', 0.03);
  }

  public playCorrect(comboMultiplier: number, isSpecial = false): void {
    const pitchBoost = Math.min(260, (comboMultiplier - 1) * 48);
    this.playTone(420 + pitchBoost, 620 + pitchBoost, 0.11, 'triangle', 0.22);
    this.playTone(630 + pitchBoost, 840 + pitchBoost, 0.12, 'sine', 0.14, 'sfx', 0.045);
    if (isSpecial) {
      this.playTone(880 + pitchBoost, 1180 + pitchBoost, 0.18, 'triangle', 0.16, 'sfx', 0.09);
    }
  }

  public playComboMilestone(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.01, 0.12, 'triangle', 0.14, 'sfx', idx * 0.055);
    });
  }

  public playMistake(): void {
    this.playTone(190, 95, 0.22, 'sawtooth', 0.18);
    this.playTone(135, 72, 0.26, 'square', 0.1, 'sfx', 0.04);
  }

  public playRuleShift(): void {
    this.playTone(300, 620, 0.18, 'sine', 0.15);
    this.playTone(620, 440, 0.16, 'triangle', 0.13, 'sfx', 0.14);
  }

  public playPhaseUp(): void {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.15, 'triangle', 0.16, 'sfx', idx * 0.07);
    });
  }

  public playGameOver(): void {
    const notes = [349.23, 311.13, 277.18, 220];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.94, 0.24, 'sawtooth', 0.12, 'sfx', idx * 0.11);
    });
  }

  public startMusic(): void {
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    const bassLine = [110, 110, 130.81, 110, 146.83, 130.81, 98, 123.47];
    const arpLine = [440, 523.25, 659.25, 523.25, 587.33, 523.25, 392, 493.88];

    const tick = () => {
      if (!this.musicPlaying) return;
      const step = this.musicStep % bassLine.length;
      this.playTone(bassLine[step], bassLine[step] * 0.99, 0.19, 'triangle', 0.28, 'music');
      if (this.musicStep % 2 === 0) {
        this.playTone(arpLine[step], arpLine[step], 0.11, 'sine', 0.12, 'music', 0.08);
      }
      this.musicStep += 1;
    };

    this.musicTimer = window.setInterval(tick, 280);
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioManager = new AudioManager();
