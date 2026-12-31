import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { Character } from '../models/Character.js';
import { GameAsset } from '../models/GameAsset.js';
import { PlayerProgress } from '../models/PlayerProgress.js';
import { CoinTransaction } from '../models/CoinTransaction.js';
import {
  collectCocoaSchema,
  completeLevelSchema,
  saveCheckpointSchema,
  selectCharacterSchema,
} from '../validators/schemas.js';
import { AppError } from '../middleware/errorHandler.js';

async function getOrCreateProgress(playerId: string) {
  let progress = await PlayerProgress.findOne({ playerId });
  if (!progress) {
    const defaultChar = await Character.findOne({ isActive: true }).sort({ sortOrder: 1 });
    progress = await PlayerProgress.create({
      playerId,
      coinBalance: 0,
      selectedCharacterId: defaultChar?._id ?? null,
      unlockedAchievements: [],
      completedLevels: [],
      currentProgress: {},
    });
  }
  return progress;
}

export async function listActiveCharacters(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const characters = await Character.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();
    res.json({ characters });
  } catch (err) {
    next(err);
  }
}

export async function listActiveAssets(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assets = await GameAsset.find({ isActive: true })
      .sort({ category: 1, createdAt: 1 })
      .lean();
    res.json({ assets });
  } catch (err) {
    next(err);
  }
}

export async function getProgress(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const playerId = req.player?.sub || 'default-player';
    const progress = await getOrCreateProgress(playerId);
    const populated = await PlayerProgress.findById(progress._id)
      .populate('selectedCharacterId')
      .lean();
    res.json({ progress: populated });
  } catch (err) {
    next(err);
  }
}

export async function selectCharacter(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const playerId = req.player?.sub || 'default-player';
    const { characterId } = selectCharacterSchema.parse(req.body);

    if (!mongoose.Types.ObjectId.isValid(characterId)) {
      throw new AppError('Invalid character ID', 400);
    }

    const character = await Character.findOne({ _id: characterId, isActive: true });
    if (!character) {
      throw new AppError('Character not found or inactive', 404);
    }

    await getOrCreateProgress(playerId);
    const updated = await PlayerProgress.findOneAndUpdate(
      { playerId },
      { $set: { selectedCharacterId: character._id } },
      { new: true }
    )
      .populate('selectedCharacterId')
      .lean();

    res.json({ progress: updated });
  } catch (err) {
    next(err);
  }
}

export async function collectCocoa(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const playerId = req.player?.sub || 'default-player';
    const { runId, collectibleId, amount } = collectCocoaSchema.parse(req.body);

    await getOrCreateProgress(playerId);

    try {
      await CoinTransaction.create({
        playerId,
        runId,
        collectibleId,
        amount,
        transactionType: 'collect',
      });
    } catch (err: unknown) {
      // Duplicate key error (11000) means this collectible in this run was already rewarded
      if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        (err as { code: number }).code === 11000
      ) {
        const current = await PlayerProgress.findOne({ playerId }).lean();
        res.json({
          coinBalance: current?.coinBalance ?? 0,
          duplicate: true,
        });
        return;
      }
      throw err;
    }

    const updated = await PlayerProgress.findOneAndUpdate(
      { playerId },
      { $inc: { coinBalance: amount } },
      { new: true }
    ).lean();

    res.json({
      coinBalance: updated?.coinBalance ?? 0,
      duplicate: false,
    });
  } catch (err) {
    next(err);
  }
}

export async function saveCheckpoint(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const playerId = req.player?.sub || 'default-player';
    const { levelId, checkpointId } = saveCheckpointSchema.parse(req.body);

    await getOrCreateProgress(playerId);
    const updated = await PlayerProgress.findOneAndUpdate(
      { playerId },
      {
        $set: {
          [`currentProgress.${levelId}.levelId`]: levelId,
          [`currentProgress.${levelId}.lastCheckpointId`]: checkpointId,
        },
      },
      { new: true }
    ).lean();

    res.json({ progress: updated });
  } catch (err) {
    next(err);
  }
}

export async function completeLevel(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const playerId = req.player?.sub || 'default-player';
    const { levelId, timeMs, podsCollected } = completeLevelSchema.parse(req.body);

    const progress = await getOrCreateProgress(playerId);
    const alreadyCompleted = progress.completedLevels.includes(levelId);
    const bonusAmount = alreadyCompleted ? 0 : 5;

    if (bonusAmount > 0) {
      await CoinTransaction.create({
        playerId,
        referenceId: `level-bonus:${levelId}`,
        amount: bonusAmount,
        transactionType: 'level_bonus',
      });
    }

    const prevBestTime = progress.currentProgress?.[levelId]?.bestTimeMs;
    const prevBestPods = progress.currentProgress?.[levelId]?.bestPodsCollected ?? 0;

    const nextBestTime =
      timeMs !== undefined
        ? prevBestTime !== undefined
          ? Math.min(prevBestTime, timeMs)
          : timeMs
        : prevBestTime;

    const nextBestPods =
      podsCollected !== undefined
        ? Math.max(prevBestPods, podsCollected)
        : prevBestPods;

    const updated = await PlayerProgress.findOneAndUpdate(
      { playerId },
      {
        $addToSet: { completedLevels: levelId },
        $inc: { coinBalance: bonusAmount },
        $set: {
          [`currentProgress.${levelId}`]: {
            levelId,
            bestTimeMs: nextBestTime,
            bestPodsCollected: nextBestPods,
            completedAt: new Date(),
          },
        },
      },
      { new: true }
    ).lean();

    res.json({
      progress: updated,
      bonusAwarded: bonusAmount,
      coinBalance: updated?.coinBalance ?? 0,
    });
  } catch (err) {
    next(err);
  }
}
