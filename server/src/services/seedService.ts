import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { Character } from '../models/Character.js';
import { Achievement } from '../models/Achievement.js';
import { PlayerProgress } from '../models/PlayerProgress.js';

export const DEFAULT_CHARACTERS = [
  {
    name: 'Víla Amálka',
    slug: 'vila-amalka',
    description:
      'Gentle forest fairy with a flower-crowned smile who brings woodland magic and sweet cocoa breezes wherever she dances.',
    portraitUrl: '/placeholders/characters/amalka.svg',
    accentColor: '#f59e0b',
    sortOrder: 1,
    isDefault: true,
    isActive: true,
    animationConfig: {
      frameWidth: 64,
      frameHeight: 64,
      rows: 1,
      columns: 1,
      idleFrames: [0],
      runFrames: [0],
      jumpFrames: [0],
      fps: 8,
    },
  },
  {
    name: 'Blossom',
    slug: 'blossom',
    description:
      'Bright, clever, and full of rosy determination—leading the cocoa quest with a signature bow and sparkling confidence.',
    portraitUrl: '/placeholders/characters/blossom.svg',
    accentColor: '#f43f5e',
    sortOrder: 2,
    isDefault: true,
    isActive: true,
    animationConfig: {
      frameWidth: 64,
      frameHeight: 64,
      rows: 1,
      columns: 1,
      idleFrames: [0],
      runFrames: [0],
      jumpFrames: [0],
      fps: 8,
    },
  },
  {
    name: 'Bubbles',
    slug: 'bubbles',
    description:
      'Sweet-hearted, joyful, and bubbly—floating over caramel rivers with sky-blue cheer and giggles.',
    portraitUrl: '/placeholders/characters/bubbles.svg',
    accentColor: '#38bdf8',
    sortOrder: 3,
    isDefault: true,
    isActive: true,
    animationConfig: {
      frameWidth: 64,
      frameHeight: 64,
      rows: 1,
      columns: 1,
      idleFrames: [0],
      runFrames: [0],
      jumpFrames: [0],
      fps: 8,
    },
  },
  {
    name: 'Buttercup',
    slug: 'buttercup',
    description:
      'Bold, energetic, and fearless—leaping across chocolate cliffs with emerald-green spirit and unstoppable momentum.',
    portraitUrl: '/placeholders/characters/buttercup.svg',
    accentColor: '#10b981',
    sortOrder: 4,
    isDefault: true,
    isActive: true,
    animationConfig: {
      frameWidth: 64,
      frameHeight: 64,
      rows: 1,
      columns: 1,
      idleFrames: [0],
      runFrames: [0],
      jumpFrames: [0],
      fps: 8,
    },
  },
];

export const DEFAULT_ACHIEVEMENTS = [
  {
    title: 'First Cocoa Ribbon',
    description: 'A sweet keepsake celebrating the very beginning of your cocoa forest adventure.',
    imageUrl: '/placeholders/achievements/memory-1.svg',
    coinCost: 5,
    sortOrder: 1,
    isActive: true,
  },
  {
    title: 'Caramel Meadow Picnic',
    description: 'Warm sunshine, woodland flowers, and a basket brimming with chocolate truffles.',
    imageUrl: '/placeholders/achievements/memory-2.svg',
    coinCost: 12,
    sortOrder: 2,
    isActive: true,
  },
  {
    title: 'Starlight Sugar Trio',
    description: 'Pink, blue, and green sparkles dancing together above the cocoa canopy.',
    imageUrl: '/placeholders/achievements/memory-3.svg',
    coinCost: 20,
    sortOrder: 3,
    isActive: true,
  },
  {
    title: 'Golden Cocoa Crown',
    description: 'The rarest treasure of the Enchanted Chocolate Kingdom, saved for a true explorer.',
    imageUrl: '/placeholders/achievements/memory-4.svg',
    coinCost: 30,
    sortOrder: 4,
    isActive: true,
  },
];

export async function ensureSeeded(): Promise<void> {
  // 1. Seed Admin
  const existingAdmin = await Admin.findOne({ email: env.adminEmail.toLowerCase() });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await Admin.create({
      email: env.adminEmail.toLowerCase(),
      passwordHash,
      role: 'admin',
    });
  }

  // 2. Seed SiteSettings
  const existingSettings = await SiteSettings.findOne({ key: 'primary' });
  if (!existingSettings) {
    const playerPinHash = await bcrypt.hash(env.defaultPlayerPin, 10);
    await SiteSettings.create({
      key: 'primary',
      recipientName: 'Amálka',
      heading: 'A Magical Cocoa & Forest Present for Amálka',
      introMessage:
        'Unwrap this enchanted adventure filled with woodland magic, Powerpuff sparkle, and sweet cocoa treasures crafted especially for you.',
      playerPinHash,
      themeSettings: {
        ribbonText: 'Made with Love & Cocoa Magic',
        giftNote: 'Tap the ribboned gift box to begin your adventure!',
        pinPrompt: 'Enter your secret 4-digit gift PIN to step inside',
        worldTitle: 'Cocoa Meadow & Caramel Falls',
      },
    });
  }

  // 3. Seed Characters if empty
  const charCount = await Character.countDocuments();
  let firstCharId = null;
  if (charCount === 0) {
    const created = await Character.insertMany(DEFAULT_CHARACTERS);
    firstCharId = created[0]._id;
  } else {
    const first = await Character.findOne().sort({ sortOrder: 1 });
    firstCharId = first?._id ?? null;
  }

  // 4. Seed Achievements if empty
  const achCount = await Achievement.countDocuments();
  if (achCount === 0) {
    await Achievement.insertMany(DEFAULT_ACHIEVEMENTS);
  }

  // 5. Seed default PlayerProgress if missing
  const existingProgress = await PlayerProgress.findOne({ playerId: 'default-player' });
  if (!existingProgress) {
    await PlayerProgress.create({
      playerId: 'default-player',
      coinBalance: 0,
      selectedCharacterId: firstCharId,
      unlockedAchievements: [],
      completedLevels: [],
      currentProgress: {},
    });
  }
}
