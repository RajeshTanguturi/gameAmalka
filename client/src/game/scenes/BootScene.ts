import Phaser from 'phaser';
import type { GameBridge } from '../types';

export class BootScene extends Phaser.Scene {
  private bridge!: GameBridge;

  constructor() {
    super({ key: 'BootScene' });
  }

  init(data: { bridge: GameBridge }) {
    this.bridge = data.bridge;
  }

  preload() {
    const { character, assets } = this.bridge;
    this.load.crossOrigin = 'anonymous';

    const loadImageOrSvg = (key: string, url: string) => {
      if (this.textures.exists(key)) return;
      if (/\.svg(\?|$)/i.test(url)) {
        this.load.svg(key, url, { width: 128, height: 128 });
      } else {
        this.load.image(key, url);
      }
    };

    // Load character sprite sheet or portrait if not already cached
    if (character.spriteSheetUrl) {
      const key = `char-sheet-${character._id}`;
      if (!this.textures.exists(key)) {
        this.load.spritesheet(key, character.spriteSheetUrl, {
          frameWidth: character.animationConfig?.frameWidth || 64,
          frameHeight: character.animationConfig?.frameHeight || 64,
        });
      }
    } else if (character.portraitUrl) {
      const key = `char-portrait-${character._id}`;
      loadImageOrSvg(key, character.portraitUrl);
    }

    // Load any custom GameAssets registered by admin
    for (const asset of assets) {
      const texKey = `asset-${asset.assetKey}`;
      if (asset.imageUrl) {
        loadImageOrSvg(texKey, asset.imageUrl);
      }
    }
  }

  create() {
    this.generateProceduralTextures();
    this.scene.start('PlayScene', { bridge: this.bridge });
  }

  private generateProceduralTextures() {
    // 1. Cocoa Pod Collectible
    if (!this.textures.exists('tex-cocoa-pod')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x7c2d12, 1);
      g.fillEllipse(18, 20, 22, 30);
      g.lineStyle(2, 0xfde68a, 0.9);
      g.strokeEllipse(18, 20, 22, 30);
      g.lineStyle(2, 0xd97706, 1);
      g.lineBetween(18, 6, 18, 34);
      g.fillStyle(0x34d399, 1);
      g.fillCircle(20, 5, 4);
      g.fillStyle(0xfef08a, 0.9);
      g.fillCircle(14, 14, 2.5);
      g.generateTexture('tex-cocoa-pod', 36, 38);
      g.destroy();
    }

    // 2. Sparkle Particle
    if (!this.textures.exists('tex-sparkle')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(6, 6, 5);
      g.generateTexture('tex-sparkle', 12, 12);
      g.destroy();
    }

    // 3. Chocolate Ground Tile
    if (!this.textures.exists('tex-ground')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x4a2211, 1);
      g.fillRect(0, 0, 128, 64);
      g.fillStyle(0x9a4b25, 1);
      g.fillRect(0, 0, 128, 14);
      g.fillStyle(0xfde68a, 0.35);
      g.fillRect(0, 0, 128, 4);
      g.generateTexture('tex-ground', 128, 64);
      g.destroy();
    }

    // 4. Wafer Platform
    if (!this.textures.exists('tex-wafer')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xb45309, 1);
      g.fillRoundedRect(0, 0, 128, 28, 8);
      g.fillStyle(0xfef3c7, 0.85);
      g.fillRoundedRect(2, 2, 124, 8, 5);
      g.lineStyle(1.5, 0x78350f, 0.7);
      g.lineBetween(16, 12, 28, 24);
      g.lineBetween(48, 12, 60, 24);
      g.lineBetween(80, 12, 92, 24);
      g.generateTexture('tex-wafer', 128, 28);
      g.destroy();
    }

    // 5. Caramel Bridge
    if (!this.textures.exists('tex-caramel')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xd97706, 1);
      g.fillRoundedRect(0, 0, 128, 28, 10);
      g.fillStyle(0xfbbf24, 0.9);
      g.fillRoundedRect(4, 3, 120, 9, 6);
      g.generateTexture('tex-caramel', 128, 28);
      g.destroy();
    }

    // 6. Hazard (Dark Chocolate Spikes)
    if (!this.textures.exists('tex-hazard')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xbe123c, 1);
      for (let x = 0; x < 70; x += 14) {
        g.fillTriangle(x, 22, x + 7, 2, x + 14, 22);
      }
      g.generateTexture('tex-hazard', 70, 22);
      g.destroy();
    }

    // 7. Checkpoints
    if (!this.textures.exists('tex-checkpoint')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xfef3c7, 1);
      g.fillRect(6, 4, 5, 52);
      g.fillStyle(0xf43f5e, 1);
      g.fillTriangle(11, 6, 42, 17, 11, 28);
      g.generateTexture('tex-checkpoint', 46, 58);
      g.destroy();
    }

    if (!this.textures.exists('tex-checkpoint-active')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xfef3c7, 1);
      g.fillRect(6, 4, 5, 52);
      g.fillStyle(0x10b981, 1);
      g.fillTriangle(11, 6, 42, 17, 11, 28);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(8.5, 4, 4);
      g.generateTexture('tex-checkpoint-active', 46, 58);
      g.destroy();
    }

    // 8. Finish Arch
    if (!this.textures.exists('tex-finish')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xf43f5e, 1);
      g.fillRoundedRect(8, 22, 14, 98, 6);
      g.fillRoundedRect(74, 22, 14, 98, 6);
      g.fillStyle(0xfbbf24, 1);
      g.fillRoundedRect(4, 12, 88, 20, 10);
      g.fillStyle(0xec4899, 1);
      g.fillCircle(48, 12, 12);
      g.generateTexture('tex-finish', 96, 120);
      g.destroy();
    }

    // 9. Fallback Character Token (in case an external image fails to load)
    if (!this.textures.exists('tex-player-fallback')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xf472b6, 1);
      g.fillRoundedRect(4, 4, 56, 56, 18);
      g.fillStyle(0xffe4d6, 1);
      g.fillCircle(32, 30, 18);
      g.fillStyle(0x3b2114, 1);
      g.fillCircle(26, 28, 3);
      g.fillCircle(38, 28, 3);
      g.generateTexture('tex-player-fallback', 64, 64);
      g.destroy();
    }
  }
}
