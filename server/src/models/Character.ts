import mongoose, { Document, Schema } from 'mongoose';

export interface IAnimationConfig {
  frameWidth: number;
  frameHeight: number;
  rows: number;
  columns: number;
  idleFrames: number[];
  runFrames: number[];
  jumpFrames: number[];
  fps: number;
}

export interface ICharacter extends Document {
  name: string;
  slug: string;
  description: string;
  portraitUrl: string;
  portraitPublicId?: string;
  spriteSheetUrl?: string;
  spriteSheetPublicId?: string;
  animationConfig: IAnimationConfig;
  accentColor: string;
  isActive: boolean;
  sortOrder: number;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const characterSchema = new Schema<ICharacter>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    portraitUrl: {
      type: String,
      required: true,
      trim: true,
    },
    portraitPublicId: {
      type: String,
      trim: true,
    },
    spriteSheetUrl: {
      type: String,
      trim: true,
    },
    spriteSheetPublicId: {
      type: String,
      trim: true,
    },
    animationConfig: {
      frameWidth: { type: Number, default: 64, min: 8, max: 1024 },
      frameHeight: { type: Number, default: 64, min: 8, max: 1024 },
      rows: { type: Number, default: 1, min: 1, max: 64 },
      columns: { type: Number, default: 1, min: 1, max: 64 },
      idleFrames: { type: [Number], default: [0] },
      runFrames: { type: [Number], default: [0] },
      jumpFrames: { type: [Number], default: [0] },
      fps: { type: Number, default: 8, min: 1, max: 60 },
    },
    accentColor: {
      type: String,
      default: '#f472b6',
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

characterSchema.index({ isActive: 1, sortOrder: 1 });

export const Character = mongoose.model<ICharacter>('Character', characterSchema);
