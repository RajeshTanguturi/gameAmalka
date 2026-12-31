import { z } from 'zod';

export const pinVerifySchema = z.object({
  pin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits'),
});

export const adminLoginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const selectCharacterSchema = z.object({
  characterId: z.string().min(1, 'characterId is required'),
});

export const collectCocoaSchema = z.object({
  runId: z.string().min(1).max(100),
  collectibleId: z.string().min(1).max(100),
  amount: z.number().int().min(1).max(10).default(1),
});

export const saveCheckpointSchema = z.object({
  levelId: z.string().min(1).max(60),
  checkpointId: z.string().min(1).max(60),
});

export const completeLevelSchema = z.object({
  levelId: z.string().min(1).max(60),
  runId: z.string().min(1).max(100),
  timeMs: z.number().int().min(0).optional(),
  podsCollected: z.number().int().min(0).optional(),
});

export const animationConfigSchema = z.object({
  frameWidth: z.number().int().min(8).max(1024).default(64),
  frameHeight: z.number().int().min(8).max(1024).default(64),
  rows: z.number().int().min(1).max(64).default(1),
  columns: z.number().int().min(1).max(64).default(1),
  idleFrames: z.array(z.number().int().min(0)).min(1).default([0]),
  runFrames: z.array(z.number().int().min(0)).min(1).default([0]),
  jumpFrames: z.array(z.number().int().min(0)).min(1).default([0]),
  fps: z.number().int().min(1).max(60).default(8),
});

export const characterUpsertSchema = z.object({
  name: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(300),
  portraitUrl: z.string().trim().min(1),
  portraitPublicId: z.string().trim().optional(),
  spriteSheetUrl: z.string().trim().optional().or(z.literal('')),
  spriteSheetPublicId: z.string().trim().optional(),
  animationConfig: animationConfigSchema.optional(),
  accentColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default('#f472b6'),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(10),
});

export const achievementUpsertSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(400),
  imageUrl: z.string().trim().min(1),
  imagePublicId: z.string().trim().optional(),
  thumbnailUrl: z.string().trim().optional(),
  coinCost: z.number().int().min(0),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(10),
});

export const gameAssetCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  assetKey: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9_-]+$/i, 'assetKey can only contain letters, numbers, hyphens, and underscores'),
  category: z.enum(['character', 'collectible', 'decoration', 'obstacle', 'background']),
  imageUrl: z.string().trim().min(1),
  imagePublicId: z.string().trim().optional(),
  thumbnailUrl: z.string().trim().optional(),
  metadata: z.record(z.unknown()).optional(),
  isActive: z.boolean().default(true),
});

export const resetCoinsSchema = z.object({
  coinBalance: z.number().int().min(0).default(0),
});

export const siteSettingsUpdateSchema = z.object({
  recipientName: z.string().trim().min(1).max(60).optional(),
  heading: z.string().trim().min(1).max(140).optional(),
  introMessage: z.string().trim().min(1).max(600).optional(),
  newPin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits').optional(),
  themeSettings: z
    .object({
      ribbonText: z.string().trim().min(1).max(100).optional(),
      giftNote: z.string().trim().min(1).max(160).optional(),
      pinPrompt: z.string().trim().min(1).max(160).optional(),
      worldTitle: z.string().trim().min(1).max(100).optional(),
    })
    .optional(),
});

export const signedUploadRequestSchema = z.object({
  folder: z.enum(['characters', 'achievements', 'game-assets']),
});
