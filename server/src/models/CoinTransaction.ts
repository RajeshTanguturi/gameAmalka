import mongoose, { Document, Schema } from 'mongoose';

export type TransactionType =
  | 'collect'
  | 'unlock'
  | 'level_bonus'
  | 'admin_reset';

export interface ICoinTransaction extends Document {
  runId?: string;
  playerId: string;
  collectibleId?: string;
  referenceId?: string;
  amount: number;
  transactionType: TransactionType;
  createdAt: Date;
}

const coinTransactionSchema = new Schema<ICoinTransaction>(
  {
    runId: {
      type: String,
      trim: true,
    },
    playerId: {
      type: String,
      required: true,
      default: 'default-player',
      index: true,
    },
    collectibleId: {
      type: String,
      trim: true,
    },
    referenceId: {
      type: String,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      validate: {
        validator: Number.isInteger,
        message: 'amount must be an integer',
      },
    },
    transactionType: {
      type: String,
      enum: ['collect', 'unlock', 'level_bonus', 'admin_reset'],
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Prevent duplicate rewards for the same collectible in a run (or globally per level collectible)
coinTransactionSchema.index(
  { playerId: 1, runId: 1, collectibleId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      transactionType: 'collect',
      collectibleId: { $type: 'string' },
      runId: { $type: 'string' },
    },
  }
);

// Prevent duplicate achievement unlock charges
coinTransactionSchema.index(
  { playerId: 1, transactionType: 1, referenceId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      transactionType: 'unlock',
      referenceId: { $type: 'string' },
    },
  }
);

export const CoinTransaction = mongoose.model<ICoinTransaction>(
  'CoinTransaction',
  coinTransactionSchema
);
