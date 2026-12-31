import Phaser from 'phaser';
import type { GameBridge } from '../types';
import { soundFx } from '../sound';

export class PlayScene extends Phaser.Scene {
  private bridge!: GameBridge;
  private player!: Phaser.Physics.Arcade.Sprite;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private oneWayPlatforms!: Phaser.Physics.Arcade.StaticGroup;
  private cocoaPods!: Phaser.Physics.Arcade.Group;
  private hazards!: Phaser.Physics.Arcade.StaticGroup;
  private sparkleEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;

  private respawnPoint = { x: 110, y: 520 };
  private sessionPods = 0;
  private totalBalance = 0;
  private collectedIds = new Set<string>();
  private activatedCheckpoints = new Set<string>();
  private isPaused = false;
  private levelCompleted = false;
  private startTimeMs = 0;
  private coyoteTimerMs = 0;
  private jumpBufferMs = 0;
  private jumpWasPressed = false;
  private hasSpriteSheet = false;
  private baseScaleX = 1;
  private baseScaleY = 1;

  constructor() {
    super({ key: 'PlayScene' });
  }

  init(data: { bridge: GameBridge }) {
    this.bridge = data.bridge;
    this.sessionPods = 0;
    this.totalBalance = data.bridge.initialCoinBalance;
    this.collectedIds.clear();
    this.activatedCheckpoints.clear();
    this.isPaused = false;
    this.levelCompleted = false;
    this.respawnPoint = { ...data.bridge.level.spawn };
  }

  create() {
    const { level, character } = this.bridge;
    this.startTimeMs = this.time.now;

    // World & Camera bounds
    this.physics.world.setBounds(0, 0, level.worldWidth, level.worldHeight + 160);
    this.cameras.main.setBounds(0, 0, level.worldWidth, level.worldHeight);

    this.createBackdrop(level.worldWidth, level.worldHeight);

    // Platforms (solid ground + one-way floating wafer/caramel platforms)
    this.platforms = this.physics.add.staticGroup();
    this.oneWayPlatforms = this.physics.add.staticGroup();
    for (const plat of level.platforms) {
      const isFloating = plat.kind === 'wafer' || plat.kind === 'caramel';
      const texKey =
        plat.kind === 'wafer'
          ? 'tex-wafer'
          : plat.kind === 'caramel'
          ? 'tex-caramel'
          : 'tex-ground';
      const group = isFloating ? this.oneWayPlatforms : this.platforms;
      const tile = group.create(plat.x, plat.y, texKey) as Phaser.Physics.Arcade.Sprite;
      tile.setDisplaySize(plat.width, plat.height);
      tile.refreshBody();
      if (isFloating && tile.body) {
        const body = tile.body as Phaser.Physics.Arcade.StaticBody;
        body.checkCollision.down = false;
        body.checkCollision.left = false;
        body.checkCollision.right = false;
      }
    }

    // Hazards
    this.hazards = this.physics.add.staticGroup();
    for (const haz of level.hazards) {
      const spike = this.hazards.create(haz.x, haz.y, 'tex-hazard') as Phaser.Physics.Arcade.Sprite;
      spike.setDisplaySize(haz.width, haz.height);
      spike.refreshBody();
    }

    // Checkpoints
    const checkpointGroup = this.physics.add.staticGroup();
    for (const cp of level.checkpoints) {
      const flag = checkpointGroup.create(
        cp.x,
        cp.y,
        'tex-checkpoint'
      ) as Phaser.Physics.Arcade.Sprite;
      flag.setData('cpId', cp.id);
    }

    // Finish Line Arch
    const finishArch = this.physics.add.staticSprite(
      level.finish.x,
      level.finish.y,
      'tex-finish'
    );

    // Cocoa Pods (collectibles)
    const customPodKey = this.textures.exists('asset-cocoa-pod')
      ? 'asset-cocoa-pod'
      : 'tex-cocoa-pod';

    this.cocoaPods = this.physics.add.group({ allowGravity: false });
    for (const podDef of level.cocoaPods) {
      const pod = this.cocoaPods.create(podDef.x, podDef.y, customPodKey) as Phaser.Physics.Arcade.Sprite;
      pod.setData('podId', podDef.id);
      pod.setDisplaySize(34, 36);
      this.tweens.add({
        targets: pod,
        y: podDef.y - 8,
        duration: 1100 + (podDef.x % 300),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Pooled sparkle particles
    this.sparkleEmitter = this.add.particles(0, 0, 'tex-sparkle', {
      speed: { min: 60, max: 180 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 450,
      gravityY: 180,
      emitting: false,
    });

    // Player setup (dynamic sprite sheet OR portrait fallback)
    const sheetKey = `char-sheet-${character._id}`;
    const portraitKey = `char-portrait-${character._id}`;
    this.hasSpriteSheet = Boolean(
      character.spriteSheetUrl && this.textures.exists(sheetKey)
    );

    const candidateKey = this.hasSpriteSheet ? sheetKey : portraitKey;
    const tex = this.textures.exists(candidateKey)
      ? this.textures.get(candidateKey)
      : null;
    const sourceImg = tex?.getSourceImage() as { width?: number } | undefined;
    const playerKey =
      tex && candidateKey !== '__MISSING' && (sourceImg?.width ?? 0) > 0
        ? candidateKey
        : 'tex-player-fallback';

    if (playerKey === 'tex-player-fallback') {
      this.hasSpriteSheet = false;
    }

    this.player = this.physics.add.sprite(
      level.spawn.x,
      level.spawn.y,
      playerKey
    );
    this.player.setDisplaySize(54, 54);
    this.baseScaleX = this.player.scaleX || 1;
    this.baseScaleY = this.player.scaleY || 1;
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    playerBody.setSize(this.player.width * 0.7, this.player.height * 0.85, true);
    this.player.setBounce(0.04);
    this.player.setCollideWorldBounds(true);
    this.player.setDragX(1100);
    this.player.setMaxVelocity(360, 760);

    if (this.hasSpriteSheet) {
      this.setupSpriteAnimations(sheetKey);
    }

    // Collisions & Overlaps
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.oneWayPlatforms);

    this.physics.add.overlap(
      this.player,
      this.cocoaPods,
      (_p, podObj) => {
        const pod = podObj as Phaser.Physics.Arcade.Sprite;
        const podId = pod.getData('podId') as string;
        if (!pod.active || this.collectedIds.has(podId)) return;

        this.collectedIds.add(podId);
        pod.disableBody(true, true);
        this.sparkleEmitter.explode(14, pod.x, pod.y);
        soundFx.playCollect(this.bridge.isMuted());

        this.sessionPods += 1;
        this.totalBalance += 1;
        this.emitHud();
        this.bridge.onCollectPod(podId);
      }
    );

    this.physics.add.overlap(this.player, this.hazards, () => {
      this.respawnPlayer();
    });

    this.physics.add.overlap(this.player, checkpointGroup, (_p, cpObj) => {
      const cp = cpObj as Phaser.Physics.Arcade.Sprite;
      const cpId = cp.getData('cpId') as string;
      if (this.activatedCheckpoints.has(cpId)) return;

      this.activatedCheckpoints.add(cpId);
      cp.setTexture('tex-checkpoint-active');
      this.respawnPoint = { x: cp.x, y: cp.y - 40 };
      this.sparkleEmitter.explode(18, cp.x, cp.y - 20);
      soundFx.playCheckpoint(this.bridge.isMuted());
      this.bridge.onCheckpoint(level.id, cpId);
    });

    this.physics.add.overlap(this.player, finishArch, () => {
      if (this.levelCompleted) return;
      this.levelCompleted = true;
      this.player.setVelocity(0, 0);
      this.sparkleEmitter.explode(30, finishArch.x, finishArch.y - 30);
      soundFx.playVictory(this.bridge.isMuted());

      const elapsed = Math.round(this.time.now - this.startTimeMs);
      this.bridge.onLevelComplete({
        levelId: level.id,
        timeMs: elapsed,
        podsCollected: this.sessionPods,
      });
    });

    // Camera follow
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // Keyboard controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    }

    this.emitHud();
  }

  update(_time: number, delta: number) {
    if (this.isPaused || this.levelCompleted) return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down;

    if (onGround) {
      this.coyoteTimerMs = 140;
    } else {
      this.coyoteTimerMs = Math.max(0, this.coyoteTimerMs - delta);
    }

    const touch = this.bridge.touchInput;
    const moveLeft = Boolean(this.cursors?.left.isDown || this.keyA?.isDown || touch.left);
    const moveRight = Boolean(this.cursors?.right.isDown || this.keyD?.isDown || touch.right);
    const jumpDown = Boolean(
      this.cursors?.up.isDown || this.keyW?.isDown || this.keySpace?.isDown || touch.jump
    );

    // Smooth momentum acceleration (Hill-Climb-inspired responsiveness)
    if (moveLeft && !moveRight) {
      this.player.setAccelerationX(-1500);
      this.player.setFlipX(true);
    } else if (moveRight && !moveLeft) {
      this.player.setAccelerationX(1500);
      this.player.setFlipX(false);
    } else {
      this.player.setAccelerationX(0);
    }

    // Jump with coyote time & jump buffer
    const jumpJustPressed = jumpDown && !this.jumpWasPressed;
    this.jumpWasPressed = jumpDown;

    if (jumpJustPressed) {
      this.jumpBufferMs = 120;
    } else {
      this.jumpBufferMs = Math.max(0, this.jumpBufferMs - delta);
    }

    if (this.jumpBufferMs > 0 && this.coyoteTimerMs > 0) {
      this.player.setVelocityY(-620);
      this.coyoteTimerMs = 0;
      this.jumpBufferMs = 0;
      soundFx.playJump(this.bridge.isMuted());
    }

    // Animations or portrait fallback motion
    if (this.hasSpriteSheet) {
      if (!onGround) {
        this.player.play('char-jump', true);
      } else if (Math.abs(body.velocity.x) > 25) {
        this.player.play('char-run', true);
      } else {
        this.player.play('char-idle', true);
      }
    } else {
      // Fallback squash/tilt for single-portrait characters
      const speedRatio = body.velocity.x / 320;
      this.player.setRotation(speedRatio * 0.14);
      if (!onGround) {
        this.player.setScale(this.baseScaleX * 0.94, this.baseScaleY * 1.08);
      } else {
        this.player.setScale(this.baseScaleX, this.baseScaleY);
      }
    }

    // Pitfall check
    if (this.player.y > this.bridge.level.worldHeight + 90) {
      this.respawnPlayer();
    }
  }

  public togglePause(): boolean {
    if (this.levelCompleted) return this.isPaused;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.physics.pause();
    } else {
      this.physics.resume();
    }
    this.emitHud();
    return this.isPaused;
  }

  public restartLevel() {
    this.scene.restart({ bridge: this.bridge });
  }

  private respawnPlayer() {
    soundFx.playHit(this.bridge.isMuted());
    this.player.setVelocity(0, 0);
    this.player.setPosition(this.respawnPoint.x, this.respawnPoint.y);
    this.cameras.main.shake(180, 0.008);
  }

  private emitHud() {
    this.bridge.onHudUpdate({
      sessionPods: this.sessionPods,
      totalBalance: this.totalBalance,
      paused: this.isPaused,
    });
  }

  private setupSpriteAnimations(sheetKey: string) {
    const cfg = this.bridge.character.animationConfig;
    const fps = cfg?.fps || 8;
    if (!this.anims.exists('char-idle')) {
      this.anims.create({
        key: 'char-idle',
        frames: this.anims.generateFrameNumbers(sheetKey, {
          frames: cfg?.idleFrames?.length ? cfg.idleFrames : [0],
        }),
        frameRate: fps,
        repeat: -1,
      });
    }
    if (!this.anims.exists('char-run')) {
      this.anims.create({
        key: 'char-run',
        frames: this.anims.generateFrameNumbers(sheetKey, {
          frames: cfg?.runFrames?.length ? cfg.runFrames : [0],
        }),
        frameRate: fps,
        repeat: -1,
      });
    }
    if (!this.anims.exists('char-jump')) {
      this.anims.create({
        key: 'char-jump',
        frames: this.anims.generateFrameNumbers(sheetKey, {
          frames: cfg?.jumpFrames?.length ? cfg.jumpFrames : [0],
        }),
        frameRate: fps,
        repeat: 0,
      });
    }
  }

  private createBackdrop(worldWidth: number, worldHeight: number) {
    // Rich warm cocoa sky gradient
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x2a140c, 0x2a140c, 0x5b2a17, 0x5b2a17, 1);
    bg.fillRect(0, 0, worldWidth, worldHeight);

    // Distant caramel hills & magical forest silhouettes
    const hills = this.add.graphics();
    hills.fillStyle(0x3f1e12, 0.75);
    for (let x = 0; x < worldWidth; x += 420) {
      hills.fillEllipse(x + 210, worldHeight - 90, 520, 260);
    }

    // Soft glowing stars / fireflies in the cocoa sky
    const stars = this.add.graphics();
    for (let x = 60; x < worldWidth; x += 140) {
      const y = 70 + ((x * 37) % 240);
      const color = x % 3 === 0 ? 0xf472b6 : x % 2 === 0 ? 0x38bdf8 : 0xfef08a;
      stars.fillStyle(color, 0.55);
      stars.fillCircle(x, y, 3.5);
    }
  }
}
