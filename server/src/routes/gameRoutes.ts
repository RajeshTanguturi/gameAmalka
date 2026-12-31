import { Router } from 'express';
import { requirePlayer } from '../middleware/auth.js';
import {
  collectCocoa,
  completeLevel,
  getProgress,
  listActiveAssets,
  listActiveCharacters,
  saveCheckpoint,
  selectCharacter,
} from '../controllers/gameController.js';

const router = Router();

router.use(requirePlayer);

router.get('/characters', listActiveCharacters);
router.get('/assets', listActiveAssets);
router.get('/progress', getProgress);
router.post('/progress/character', selectCharacter);
router.post('/progress/collect', collectCocoa);
router.post('/progress/checkpoint', saveCheckpoint);
router.post('/progress/complete-level', completeLevel);

export default router;
