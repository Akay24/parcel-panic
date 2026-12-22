import Phaser from 'phaser';
import { audioManager } from './audio/AudioManager';
import { SCENES } from './config/constants';
import { createPhaserConfig } from './config/gameConfig';
import { platformAdapter } from './platform';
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
  const game = new Phaser.Game(config);

  const handleSystemPause = () => {
    audioManager.setSystemPaused(true);
    const gameScene = game.scene.getScene(SCENES.GAME) as GameScene | undefined;
    if (gameScene && game.scene.isActive(SCENES.GAME)) {
      gameScene.pauseBySystem();
    }
  };

  const handleSystemResume = () => {
    audioManager.setSystemPaused(false);
    const gameScene = game.scene.getScene(SCENES.GAME) as GameScene | undefined;
    if (gameScene && gameScene.isSystemPaused()) {
      gameScene.resumeBySystem();
    }
  };

  platformAdapter.init({
    onPause: handleSystemPause,
    onResume: handleSystemResume,
  });

  const onVisibilityChange = () => {
    if (document.hidden) {
      handleSystemPause();
    } else {
      handleSystemResume();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  game.events.once('destroy', () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    platformAdapter.destroy();
  });

  return game;
}
