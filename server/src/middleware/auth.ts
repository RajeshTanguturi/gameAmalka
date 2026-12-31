import { Request, Response, NextFunction } from 'express';
import {
  ADMIN_COOKIE_NAME,
  PLAYER_COOKIE_NAME,
  TokenPayload,
  verifyToken,
} from '../utils/jwt.js';

export interface AuthenticatedRequest extends Request {
  player?: TokenPayload;
  admin?: TokenPayload;
}

export function requirePlayer(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const token = req.cookies?.[PLAYER_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: 'Please enter the gift PIN first.' });
    return;
  }

  try {
    const payload = verifyToken(token);
    if (payload.role !== 'player') {
      res.status(403).json({ error: 'Invalid player session.' });
      return;
    }
    req.player = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Please enter the PIN again.' });
  }
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }

  try {
    const payload = verifyToken(token);
    if (payload.role !== 'admin') {
      res.status(403).json({ error: 'Admin privileges required.' });
      return;
    }
    req.admin = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Admin session expired. Please sign in again.' });
  }
}
