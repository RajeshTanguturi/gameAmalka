import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { Character } from '../models/Character.js';
import { Achievement } from '../models/Achievement.js';
import { GameAsset } from '../models/GameAsset.js';
import { PlayerProgress } from '../models/PlayerProgress.js';
import { CoinTransaction } from '../models/CoinTransaction.js';
import { SiteSettings } from '../models/SiteSettings.js';
import {
  buildVariantUrls,
  createSignedUploadParams,
  deleteCloudinaryAsset,
  isCloudinaryConfigured,
} from '../config/cloudinary.js';
import {
  achievementUpsertSchema,
  characterUpsertSchema,
  gameAssetCreateSchema,
  resetCoinsSchema,
  signedUploadRequestSchema,
  siteSettingsUpdateSchema,
} from '../validators/schemas.js';
import { AppError } from '../middleware/errorHandler.js';

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
    '-' +
    Math.random().toString(36).slice(2, 6)
  );
}

// --- Cloudinary Signed Uploads ---

export function getUploadStatus(_req: AuthenticatedRequest, res: Response): void {
  res.json({ configured: isCloudinaryConfigured() });
}

export function requestSignedUpload(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  try {
    const { folder } = signedUploadRequestSchema.parse(req.body);
    if (!isCloudinaryConfigured()) {
      throw new AppError(
        'Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.',
        503
      );
    }
    const params = createSignedUploadParams(folder);
    res.json(params);
  } catch (err) {
    next(err);
  }
}

// --- Characters ---

export async function adminListCharacters(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const characters = await Character.find()
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();
    res.json({ characters });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateCharacter(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = characterUpsertSchema.parse(req.body);
    const character = await Character.create({
      ...data,
      slug: slugify(data.name),
      spriteSheetUrl: data.spriteSheetUrl || undefined,
    });
    res.status(201).json({ character });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateCharacter(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid character ID', 400);
    }
    const data = characterUpsertSchema.partial().parse(req.body);
    const character = await Character.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true }
    );
    if (!character) {
      throw new AppError('Character not found', 404);
    }
    res.json({ character });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteCharacter(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid character ID', 400);
    }
    const character = await Character.findByIdAndDelete(id);
    if (!character) {
      throw new AppError('Character not found', 404);
    }

    if (character.portraitPublicId) {
      await deleteCloudinaryAsset(character.portraitPublicId).catch(() => {});
    }
    if (character.spriteSheetPublicId) {
      await deleteCloudinaryAsset(character.spriteSheetPublicId).catch(() => {});
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

// --- Achievements ---

export async function adminListAchievements(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const achievements = await Achievement.find()
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();
    res.json({ achievements });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateAchievement(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = achievementUpsertSchema.parse(req.body);
    const variants = data.imagePublicId
      ? buildVariantUrls(data.imagePublicId)
      : null;

    const achievement = await Achievement.create({
      ...data,
      thumbnailUrl: data.thumbnailUrl || variants?.thumbnail,
    });
    res.status(201).json({ achievement });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateAchievement(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid achievement ID', 400);
    }
    const data = achievementUpsertSchema.partial().parse(req.body);
    const achievement = await Achievement.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true }
    );
    if (!achievement) {
      throw new AppError('Achievement not found', 404);
    }
    res.json({ achievement });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteAchievement(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid achievement ID', 400);
    }
    const achievement = await Achievement.findByIdAndDelete(id);
    if (!achievement) {
      throw new AppError('Achievement not found', 404);
    }
    if (achievement.imagePublicId) {
      await deleteCloudinaryAsset(achievement.imagePublicId).catch(() => {});
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

// --- Game Assets ---

export async function adminListAssets(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assets = await GameAsset.find()
      .sort({ category: 1, createdAt: -1 })
      .lean();
    res.json({ assets });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateAsset(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = gameAssetCreateSchema.parse(req.body);
    const variants = data.imagePublicId
      ? buildVariantUrls(data.imagePublicId)
      : null;

    const asset = await GameAsset.create({
      ...data,
      thumbnailUrl: data.thumbnailUrl || variants?.thumbnail,
    });
    res.status(201).json({ asset });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteAsset(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid asset ID', 400);
    }
    const asset = await GameAsset.findByIdAndDelete(id);
    if (!asset) {
      throw new AppError('Asset not found', 404);
    }
    if (asset.imagePublicId) {
      await deleteCloudinaryAsset(asset.imagePublicId).catch(() => {});
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

// --- Player Progress Management ---

export async function adminGetProgress(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const progress = await PlayerProgress.findOne({ playerId: 'default-player' })
      .populate('selectedCharacterId')
      .populate('unlockedAchievements')
      .lean();
    res.json({ progress });
  } catch (err) {
    next(err);
  }
}

export async function adminResetCoins(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { coinBalance } = resetCoinsSchema.parse(req.body);
    const progress = await PlayerProgress.findOneAndUpdate(
      { playerId: 'default-player' },
      { $set: { coinBalance } },
      { new: true, upsert: true }
    )
      .populate('selectedCharacterId')
      .populate('unlockedAchievements')
      .lean();

    await CoinTransaction.create({
      playerId: 'default-player',
      amount: coinBalance,
      transactionType: 'admin_reset',
      referenceId: `reset-coins-${Date.now()}`,
    });

    res.json({ progress });
  } catch (err) {
    next(err);
  }
}

export async function adminResetGame(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const firstActiveChar = await Character.findOne({ isActive: true }).sort({
      sortOrder: 1,
    });

    const progress = await PlayerProgress.findOneAndUpdate(
      { playerId: 'default-player' },
      {
        $set: {
          coinBalance: 0,
          selectedCharacterId: firstActiveChar?._id ?? null,
          unlockedAchievements: [],
          completedLevels: [],
          currentProgress: {},
        },
      },
      { new: true, upsert: true }
    )
      .populate('selectedCharacterId')
      .populate('unlockedAchievements')
      .lean();

    await CoinTransaction.deleteMany({ playerId: 'default-player' });

    res.json({ progress });
  } catch (err) {
    next(err);
  }
}

// --- Site Personalisation Settings ---

export async function adminGetSettings(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const settings = await SiteSettings.findOne({ key: 'primary' }).lean();
    if (!settings) {
      throw new AppError('Site settings not initialized', 500);
    }
    res.json({
      recipientName: settings.recipientName,
      heading: settings.heading,
      introMessage: settings.introMessage,
      themeSettings: settings.themeSettings,
    });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateSettings(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = siteSettingsUpdateSchema.parse(req.body);
    const existing = await SiteSettings.findOne({ key: 'primary' });
    if (!existing) {
      throw new AppError('Site settings not initialized', 500);
    }

    if (data.recipientName !== undefined) {
      existing.recipientName = data.recipientName;
    }
    if (data.heading !== undefined) {
      existing.heading = data.heading;
    }
    if (data.introMessage !== undefined) {
      existing.introMessage = data.introMessage;
    }
    if (data.newPin !== undefined) {
      existing.playerPinHash = await bcrypt.hash(data.newPin, 10);
    }
    if (data.themeSettings) {
      existing.themeSettings = {
        ...existing.themeSettings,
        ...data.themeSettings,
      };
    }

    await existing.save();

    res.json({
      recipientName: existing.recipientName,
      heading: existing.heading,
      introMessage: existing.introMessage,
      themeSettings: existing.themeSettings,
    });
  } catch (err) {
    next(err);
  }
}
