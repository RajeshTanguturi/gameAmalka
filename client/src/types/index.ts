export interface ThemeSettings {
  ribbonText: string;
  giftNote: string;
  pinPrompt: string;
  worldTitle: string;
}

export interface SiteSettings {
  recipientName: string;
  heading: string;
  introMessage: string;
  themeSettings: ThemeSettings;
}

export interface AnimationConfig {
  frameWidth: number;
  frameHeight: number;
  rows: number;
  columns: number;
  idleFrames: number[];
  runFrames: number[];
  jumpFrames: number[];
  fps: number;
}

export interface Character {
  _id: string;
  name: string;
  slug: string;
  description: string;
  portraitUrl: string;
  portraitPublicId?: string;
  spriteSheetUrl?: string;
  spriteSheetPublicId?: string;
  animationConfig: AnimationConfig;
  accentColor: string;
  isActive: boolean;
  sortOrder: number;
  isDefault: boolean;
}

export interface Achievement {
  _id: string;
  title: string;
  description: string;
  imageUrl: string;
  thumbnailUrl?: string;
  imagePublicId?: string;
  coinCost: number;
  isActive: boolean;
  sortOrder: number;
  unlocked?: boolean;
}

export interface GameAsset {
  _id: string;
  name: string;
  assetKey: string;
  category: 'character' | 'collectible' | 'decoration' | 'obstacle' | 'background';
  imageUrl: string;
  thumbnailUrl?: string;
  imagePublicId?: string;
  metadata?: Record<string, unknown>;
  isActive: boolean;
}

export interface PlayerProgress {
  _id: string;
  playerId: string;
  coinBalance: number;
  selectedCharacterId: Character | string | null;
  unlockedAchievements: (Achievement | string)[];
  completedLevels: string[];
  currentProgress: Record<
    string,
    {
      levelId: string;
      bestTimeMs?: number;
      bestPodsCollected?: number;
      lastCheckpointId?: string;
      completedAt?: string;
    }
  >;
}
