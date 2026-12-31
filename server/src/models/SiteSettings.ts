import mongoose, { Document, Schema } from 'mongoose';

export interface IThemeSettings {
  ribbonText: string;
  giftNote: string;
  pinPrompt: string;
  worldTitle: string;
}

export interface ISiteSettings extends Document {
  key: string;
  recipientName: string;
  heading: string;
  introMessage: string;
  playerPinHash: string;
  themeSettings: IThemeSettings;
  createdAt: Date;
  updatedAt: Date;
}

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: {
      type: String,
      default: 'primary',
      unique: true,
    },
    recipientName: {
      type: String,
      required: true,
      trim: true,
      default: 'Amálka',
    },
    heading: {
      type: String,
      required: true,
      trim: true,
      default: 'A Magical Cocoa & Forest Present for Amálka',
    },
    introMessage: {
      type: String,
      required: true,
      trim: true,
      default:
        'Unwrap this enchanted adventure filled with woodland magic, Powerpuff sparkle, and sweet cocoa treasures crafted especially for you.',
    },
    playerPinHash: {
      type: String,
      required: true,
    },
    themeSettings: {
      ribbonText: {
        type: String,
        default: 'Made with Love & Cocoa Magic',
      },
      giftNote: {
        type: String,
        default: 'Tap the ribboned gift box to begin your adventure!',
      },
      pinPrompt: {
        type: String,
        default: 'Enter your secret 4-digit gift PIN to step inside',
      },
      worldTitle: {
        type: String,
        default: 'Cocoa Meadow & Caramel Falls',
      },
    },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model<ISiteSettings>(
  'SiteSettings',
  siteSettingsSchema
);
