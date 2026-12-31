import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import {
  adminCreateAchievement,
  adminCreateAsset,
  adminCreateCharacter,
  adminDeleteAchievement,
  adminDeleteAsset,
  adminDeleteCharacter,
  adminGetProgress,
  adminGetSettings,
  adminListAchievements,
  adminListAssets,
  adminListCharacters,
  adminResetCoins,
  adminResetGame,
  adminUpdateAchievement,
  adminUpdateCharacter,
  adminUpdateSettings,
  getUploadStatus,
  requestSignedUpload,
} from '../controllers/adminController.js';

const router = Router();

router.use(requireAdmin);

// Cloudinary signed uploads
router.get('/uploads/status', getUploadStatus);
router.post('/uploads/sign', requestSignedUpload);

// Characters
router.get('/characters', adminListCharacters);
router.post('/characters', adminCreateCharacter);
router.put('/characters/:id', adminUpdateCharacter);
router.delete('/characters/:id', adminDeleteCharacter);

// Achievements
router.get('/achievements', adminListAchievements);
router.post('/achievements', adminCreateAchievement);
router.put('/achievements/:id', adminUpdateAchievement);
router.delete('/achievements/:id', adminDeleteAchievement);

// Game Assets
router.get('/assets', adminListAssets);
router.post('/assets', adminCreateAsset);
router.delete('/assets/:id', adminDeleteAsset);

// Player Progress
router.get('/progress', adminGetProgress);
router.post('/progress/reset-coins', adminResetCoins);
router.post('/progress/reset-game', adminResetGame);

// Site Settings
router.get('/settings', adminGetSettings);
router.put('/settings', adminUpdateSettings);

export default router;
