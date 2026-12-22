import Phaser from 'phaser';
import { createPhaserConfig } from './config/gameConfig';
import { BootScene } from './scenes/BootScene';
import { GameOverScene } from './scenes/GameOverScene';
import { GameScene } from './scenes/GameScene';
import { MenuScene } from './scenes/MenuScene';
import { PauseScene } from './scenes/PauseScene';
import { PreloadScene } from './scenes/PreloadScene';

export function startGame(parent = 'game-container'): Phaser.Game {
  const config = createPhaserConfig(parent, [
    BootScene,
    PreloadScene,
    MenuScene,
    GameScene,
    PauseScene,
    GameOverScene,
  ]);
  return new Phaser.Game(config);
}
