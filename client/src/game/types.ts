import type { Character, GameAsset } from '../types';

export interface PlatformDef {
  x: number;
  y: number;
  width: number;
  height: number;
  kind?: 'ground' | 'wafer' | 'caramel';
}

export interface CocoaPodDef {
  id: string;
  x: number;
  y: number;
}

export interface HazardDef {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export interface LevelDefinition {
  id: string;
  name: string;
  worldWidth: number;
  worldHeight: number;
  spawn: { x: number; y: number };
  finish: { x: number; y: number };
  platforms: PlatformDef[];
  cocoaPods: CocoaPodDef[];
  hazards: HazardDef[];
  checkpoints: CheckpointDef[];
}

export interface TouchInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export interface GameBridge {
  runId: string;
  character: Character;
  assets: GameAsset[];
  level: LevelDefinition;
  initialCoinBalance: number;
  touchInput: TouchInputState;
  isMuted: () => boolean;
  onHudUpdate: (data: {
    sessionPods: number;
    totalBalance: number;
    paused: boolean;
  }) => void;
  onCollectPod: (podId: string) => void;
  onCheckpoint: (levelId: string, checkpointId: string) => void;
  onLevelComplete: (stats: {
    levelId: string;
    timeMs: number;
    podsCollected: number;
  }) => void;
}
