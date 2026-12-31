import { Router } from 'express';
import {
  getAdminSession,
  getPlayerSession,
  getPublicSettings,
  loginAdmin,
  logoutAdmin,
  logoutPlayer,
  verifyPin,
} from '../controllers/authController.js';
import { adminRateLimiter, pinRateLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/settings', getPublicSettings);
router.post('/pin/verify', pinRateLimiter, verifyPin);
router.get('/pin/session', getPlayerSession);
router.post('/pin/logout', logoutPlayer);

router.post('/admin/login', adminRateLimiter, loginAdmin);
router.get('/admin/session', getAdminSession);
router.post('/admin/logout', logoutAdmin);

export default router;
