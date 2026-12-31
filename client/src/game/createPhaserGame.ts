import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { PlayScene } from './scenes/PlayScene';
import type { GameBridge } from './types';

export interface PhaserGameHandle {
  togglePause: () => boolean;
  restart: () => void;
  destroy: () => void;
}

export function createPhaserGame(
  parent: HTMLElement,
  bridge: GameBridge
): PhaserGameHandle {
  const game = new Phaser.Game({
    type: Phaser.AUTO, // WebGL with Canvas fallback
    parent,
    width: 960,
    height: 600,
    backgroundColor: '#2a140c',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 1150 },
        debug: false,
      },
    },
    scene: [],
  });

  game.scene.add('BootScene', BootScene, false);
  game.scene.add('PlayScene', PlayScene, false);
  game.scene.start('BootScene', { bridge });

  return {
    togglePause: () => {
      const play = game.scene.getScene('PlayScene') as PlayScene | undefined;
      return play ? play.togglePause() : false;
    },
    restart: () => {
      const play = game.scene.getScene('PlayScene') as PlayScene | undefined;
      play?.restartLevel();
    },
    destroy: () => {
      game.destroy(true);
    },
  };
}
