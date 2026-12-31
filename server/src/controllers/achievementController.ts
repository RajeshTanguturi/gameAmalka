import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { Achievement } from '../models/Achievement.js';
import { PlayerProgress } from '../models/PlayerProgress.js';
import { CoinTransaction } from '../models/CoinTransaction.js';
import { AppError } from '../middleware/errorHandler.js';

export async function listAchievements(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const playerId = req.player?.sub || 'default-player';
    const [achievements, progress] = await Promise.all([
      Achievement.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean(),
      PlayerProgress.findOne({ playerId }).lean(),
    ]);

    const unlockedSet = new Set(
      (progress?.unlockedAchievements || []).map((id) => String(id))
    );

    const items = achievements.map((ach) => ({
      ...ach,
      unlocked: unlockedSet.has(String(ach._id)),
    }));

    res.json({
      achievements: items,
      coinBalance: progress?.coinBalance ?? 0,
    });
  } catch (err) {
    next(err);
  }
}

export async function unlockAchievement(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const playerId = req.player?.sub || 'default-player';
    const achievementId = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(achievementId)) {
      throw new AppError('Invalid achievement ID', 400);
    }

    const achievement = await Achievement.findOne({
      _id: achievementId,
      isActive: true,
    });
    if (!achievement) {
      throw new AppError('Achievement not found or inactive', 404);
    }

    const existingProgress = await PlayerProgress.findOne({ playerId });
    if (!existingProgress) {
      throw new AppError('Player progress not found', 404);
    }

    const alreadyUnlocked = existingProgress.unlockedAchievements.some(
      (id) => String(id) === achievementId
    );
    if (alreadyUnlocked) {
      res.json({
        unlocked: true,
        alreadyUnlocked: true,
        coinBalance: existingProgress.coinBalance,
        achievement: { ...achievement.toObject(), unlocked: true },
      });
      return;
    }

    // Atomic balance check + deduction + unlock
    const updatedProgress = await PlayerProgress.findOneAndUpdate(
      {
        playerId,
        coinBalance: { $gte: achievement.coinCost },
        unlockedAchievements: { $ne: achievement._id },
      },
      {
        $inc: { coinBalance: -achievement.coinCost },
        $addToSet: { unlockedAchievements: achievement._id },
      },
      { new: true }
    );

    if (!updatedProgress) {
      // Re-check whether it was concurrent unlock or insufficient coins
      const latest = await PlayerProgress.findOne({ playerId });
      if (
        latest?.unlockedAchievements.some((id) => String(id) === achievementId)
      ) {
        res.json({
          unlocked: true,
          alreadyUnlocked: true,
          coinBalance: latest.coinBalance,
          achievement: { ...achievement.toObject(), unlocked: true },
        });
        return;
      }
      throw new AppError(
        `You need ${achievement.coinCost} cocoa pods to unlock this memory.`,
        400
      );
    }

    await CoinTransaction.create({
      playerId,
      referenceId: achievementId,
      amount: -achievement.coinCost,
      transactionType: 'unlock',
    });

    res.json({
      unlocked: true,
      alreadyUnlocked: false,
      coinBalance: updatedProgress.coinBalance,
      achievement: { ...achievement.toObject(), unlocked: true },
    });
  } catch (err) {
    next(err);
  }
}
