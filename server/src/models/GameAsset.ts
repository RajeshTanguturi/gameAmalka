import mongoose, { Document, Schema } from 'mongoose';

export type GameAssetCategory =
  | 'character'
  | 'collectible'
  | 'decoration'
  | 'obstacle'
  | 'background';

export interface IGameAsset extends Document {
  name: string;
  assetKey: string;
  category: GameAssetCategory;
  imageUrl: string;
  imagePublicId?: string;
  thumbnailUrl?: string;
  metadata: Record<string, unknown>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const gameAssetSchema = new Schema<IGameAsset>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    assetKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    category: {
      type: String,
      enum: ['character', 'collectible', 'decoration', 'obstacle', 'background'],
      required: true,
      index: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    imagePublicId: {
      type: String,
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      trim: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

export const GameAsset = mongoose.model<IGameAsset>('GameAsset', gameAssetSchema);
