import { Router } from 'express';
import { requirePlayer } from '../middleware/auth.js';
import {
  listAchievements,
  unlockAchievement,
} from '../controllers/achievementController.js';

const router = Router();

router.use(requirePlayer);

router.get('/', listAchievements);
router.post('/:id/unlock', unlockAchievement);

export default router;
