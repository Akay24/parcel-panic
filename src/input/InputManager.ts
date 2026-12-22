import Phaser from 'phaser';

export interface InputCallbacks {
  onSortSlot: (slotIndex: number) => void;
  onPauseToggle: () => void;
  onMuteToggle: () => void;
}

/**
 * Centralizes keyboard bindings for gameplay and ensures clean teardown
 * so scene restarts never accumulate duplicate listeners.
 */
export class InputManager {
  private readonly keyHandler: (event: KeyboardEvent) => void;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly callbacks: InputCallbacks
  ) {
    this.keyHandler = (event: KeyboardEvent) => {
      if (event.repeat) return;

      switch (event.code) {
        case 'Digit1':
        case 'Numpad1':
          this.callbacks.onSortSlot(0);
          break;
        case 'Digit2':
        case 'Numpad2':
          this.callbacks.onSortSlot(1);
          break;
        case 'Digit3':
        case 'Numpad3':
          this.callbacks.onSortSlot(2);
          break;
        case 'Digit4':
        case 'Numpad4':
          this.callbacks.onSortSlot(3);
          break;
        case 'KeyP':
        case 'Escape':
          this.callbacks.onPauseToggle();
          break;
        case 'KeyM':
          this.callbacks.onMuteToggle();
          break;
      }
    };

    this.scene.input.keyboard?.on('keydown', this.keyHandler);
  }

  public destroy(): void {
    this.scene.input.keyboard?.off('keydown', this.keyHandler);
  }
}
