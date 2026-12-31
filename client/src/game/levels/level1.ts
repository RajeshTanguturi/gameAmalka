import type { LevelDefinition } from '../types';

export const LEVEL_1: LevelDefinition = {
  id: 'cocoa-meadow-1',
  name: 'Cocoa Meadow & Caramel Falls',
  worldWidth: 3600,
  worldHeight: 720,
  spawn: { x: 110, y: 520 },
  finish: { x: 3440, y: 490 },
  platforms: [
    // Starting cocoa meadow
    { x: 380, y: 650, width: 760, height: 140, kind: 'ground' },
    { x: 310, y: 500, width: 160, height: 28, kind: 'wafer' },
    { x: 540, y: 410, width: 180, height: 28, kind: 'caramel' },

    // Caramel stepping stones over first gap
    { x: 920, y: 560, width: 150, height: 28, kind: 'caramel' },
    { x: 1150, y: 470, width: 170, height: 28, kind: 'wafer' },

    // Mid-level chocolate plateau (Checkpoint 1)
    { x: 1560, y: 650, width: 560, height: 140, kind: 'ground' },
    { x: 1520, y: 440, width: 160, height: 28, kind: 'wafer' },
    { x: 1760, y: 360, width: 180, height: 28, kind: 'caramel' },

    // High wafer sky-bridge
    { x: 2050, y: 480, width: 150, height: 28, kind: 'wafer' },
    { x: 2290, y: 400, width: 180, height: 28, kind: 'caramel' },

    // Second cocoa terrace (Checkpoint 2)
    { x: 2660, y: 650, width: 420, height: 140, kind: 'ground' },
    { x: 2660, y: 460, width: 170, height: 28, kind: 'wafer' },

    // Final stretch to the gift arch
    { x: 3030, y: 520, width: 140, height: 28, kind: 'caramel' },
    { x: 3360, y: 650, width: 480, height: 140, kind: 'ground' },
  ],
  cocoaPods: [
    { id: 'pod-1', x: 260, y: 540 },
    { id: 'pod-2', x: 310, y: 445 },
    { id: 'pod-3', x: 500, y: 355 },
    { id: 'pod-4', x: 580, y: 355 },
    { id: 'pod-5', x: 690, y: 540 },
    { id: 'pod-6', x: 920, y: 505 },
    { id: 'pod-7', x: 1120, y: 415 },
    { id: 'pod-8', x: 1185, y: 415 },
    { id: 'pod-9', x: 1380, y: 540 },
    { id: 'pod-10', x: 1520, y: 385 },
    { id: 'pod-11', x: 1725, y: 305 },
    { id: 'pod-12', x: 1795, y: 305 },
    { id: 'pod-13', x: 2050, y: 425 },
    { id: 'pod-14', x: 2260, y: 345 },
    { id: 'pod-15', x: 2330, y: 345 },
    { id: 'pod-16', x: 2540, y: 540 },
    { id: 'pod-17', x: 2660, y: 405 },
    { id: 'pod-18', x: 2810, y: 540 },
    { id: 'pod-19', x: 3030, y: 465 },
    { id: 'pod-20', x: 3230, y: 540 },
    { id: 'pod-21', x: 3320, y: 540 },
  ],
  hazards: [
    { x: 1620, y: 572, width: 70, height: 22 },
    { x: 2710, y: 572, width: 70, height: 22 },
  ],
  checkpoints: [
    { id: 'cp-1', x: 1410, y: 548 },
    { id: 'cp-2', x: 2520, y: 548 },
  ],
};
