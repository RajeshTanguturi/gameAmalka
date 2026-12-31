import type {
  Achievement,
  Character,
  GameAsset,
  PlayerProgress,
  SiteSettings,
} from '../types';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error || 'Request failed', res.status);
  }
  return data as T;
}

export const api = {
  // Public & Auth
  getPublicSettings: () => request<SiteSettings>('/api/auth/settings'),
  verifyPin: (pin: string) =>
    request<{ authenticated: boolean; recipientName: string }>('/api/auth/pin/verify', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    }),
  getPlayerSession: () => request<{ authenticated: boolean }>('/api/auth/pin/session'),
  logoutPlayer: () => request<{ ok: boolean }>('/api/auth/pin/logout', { method: 'POST' }),

  adminLogin: (email: string, password: string) =>
    request<{ authenticated: boolean; email: string }>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getAdminSession: () =>
    request<{ authenticated: boolean; email?: string }>('/api/auth/admin/session'),
  adminLogout: () => request<{ ok: boolean }>('/api/auth/admin/logout', { method: 'POST' }),

  // Player Game & Progress
  getCharacters: () => request<{ characters: Character[] }>('/api/game/characters'),
  getGameAssets: () => request<{ assets: GameAsset[] }>('/api/game/assets'),
  getProgress: () => request<{ progress: PlayerProgress }>('/api/game/progress'),
  selectCharacter: (characterId: string) =>
    request<{ progress: PlayerProgress }>('/api/game/progress/character', {
      method: 'POST',
      body: JSON.stringify({ characterId }),
    }),
  collectCocoa: (runId: string, collectibleId: string, amount = 1) =>
    request<{ coinBalance: number; duplicate: boolean }>('/api/game/progress/collect', {
      method: 'POST',
      body: JSON.stringify({ runId, collectibleId, amount }),
    }),
  saveCheckpoint: (levelId: string, checkpointId: string) =>
    request<{ progress: PlayerProgress }>('/api/game/progress/checkpoint', {
      method: 'POST',
      body: JSON.stringify({ levelId, checkpointId }),
    }),
  completeLevel: (levelId: string, runId: string, timeMs?: number, podsCollected?: number) =>
    request<{ progress: PlayerProgress; bonusAwarded: number; coinBalance: number }>(
      '/api/game/progress/complete-level',
      {
        method: 'POST',
        body: JSON.stringify({ levelId, runId, timeMs, podsCollected }),
      }
    ),

  // Achievements
  getAchievements: () =>
    request<{ achievements: Achievement[]; coinBalance: number }>('/api/achievements'),
  unlockAchievement: (id: string) =>
    request<{
      unlocked: boolean;
      alreadyUnlocked: boolean;
      coinBalance: number;
      achievement: Achievement;
    }>(`/api/achievements/${id}/unlock`, { method: 'POST' }),

  // Admin
  adminGetUploadStatus: () => request<{ configured: boolean }>('/api/admin/uploads/status'),
  adminSignUpload: (folder: 'characters' | 'achievements' | 'game-assets') =>
    request<{
      signature: string;
      timestamp: number;
      cloudName: string;
      apiKey: string;
      folder: string;
      allowedFormats: string[];
      maxFileSize: number;
    }>('/api/admin/uploads/sign', {
      method: 'POST',
      body: JSON.stringify({ folder }),
    }),

  adminListCharacters: () => request<{ characters: Character[] }>('/api/admin/characters'),
  adminCreateCharacter: (payload: Partial<Character>) =>
    request<{ character: Character }>('/api/admin/characters', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateCharacter: (id: string, payload: Partial<Character>) =>
    request<{ character: Character }>(`/api/admin/characters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteCharacter: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/characters/${id}`, { method: 'DELETE' }),

  adminListAchievements: () =>
    request<{ achievements: Achievement[] }>('/api/admin/achievements'),
  adminCreateAchievement: (payload: Partial<Achievement>) =>
    request<{ achievement: Achievement }>('/api/admin/achievements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateAchievement: (id: string, payload: Partial<Achievement>) =>
    request<{ achievement: Achievement }>(`/api/admin/achievements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteAchievement: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/achievements/${id}`, { method: 'DELETE' }),

  adminListAssets: () => request<{ assets: GameAsset[] }>('/api/admin/assets'),
  adminCreateAsset: (payload: Partial<GameAsset>) =>
    request<{ asset: GameAsset }>('/api/admin/assets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminDeleteAsset: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/assets/${id}`, { method: 'DELETE' }),

  adminGetProgress: () => request<{ progress: PlayerProgress }>('/api/admin/progress'),
  adminResetCoins: (coinBalance: number) =>
    request<{ progress: PlayerProgress }>('/api/admin/progress/reset-coins', {
      method: 'POST',
      body: JSON.stringify({ coinBalance }),
    }),
  adminResetGame: () =>
    request<{ progress: PlayerProgress }>('/api/admin/progress/reset-game', {
      method: 'POST',
    }),

  adminGetSettings: () => request<SiteSettings>('/api/admin/settings'),
  adminUpdateSettings: (payload: Partial<SiteSettings> & { newPin?: string }) =>
    request<SiteSettings>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
