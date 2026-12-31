import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILevelProgress {
  levelId: string;
  bestTimeMs?: number;
  bestPodsCollected?: number;
  lastCheckpointId?: string;
  completedAt?: Date;
}

export interface IPlayerProgress extends Document {
  playerId: string;
  coinBalance: number;
  selectedCharacterId: Types.ObjectId | null;
  unlockedAchievements: Types.ObjectId[];
  completedLevels: string[];
  currentProgress: Record<string, ILevelProgress>;
  updatedAt: Date;
  createdAt: Date;
}

const playerProgressSchema = new Schema<IPlayerProgress>(
  {
    playerId: {
      type: String,
      required: true,
      unique: true,
      default: 'default-player',
    },
    coinBalance: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'coinBalance must be an integer',
      },
    },
    selectedCharacterId: {
      type: Schema.Types.ObjectId,
      ref: 'Character',
      default: null,
    },
    unlockedAchievements: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Achievement',
      },
    ],
    completedLevels: {
      type: [String],
      default: [],
    },
    currentProgress: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

export const PlayerProgress = mongoose.model<IPlayerProgress>(
  'PlayerProgress',
  playerProgressSchema
);
