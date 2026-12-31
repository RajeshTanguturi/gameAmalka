import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { SiteSettings } from '../models/SiteSettings.js';
import { Admin } from '../models/Admin.js';
import {
  ADMIN_COOKIE_NAME,
  PLAYER_COOKIE_NAME,
  clearAuthCookie,
  setAuthCookie,
  signToken,
  verifyToken,
} from '../utils/jwt.js';
import { adminLoginSchema, pinVerifySchema } from '../validators/schemas.js';
import { AppError } from '../middleware/errorHandler.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export async function getPublicSettings(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const settings = await SiteSettings.findOne({ key: 'primary' }).lean();
    if (!settings) {
      throw new AppError('Site settings not initialized', 500);
    }

    // Never expose playerPinHash
    res.json({
      recipientName: settings.recipientName,
      heading: settings.heading,
      introMessage: settings.introMessage,
      themeSettings: settings.themeSettings,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyPin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { pin } = pinVerifySchema.parse(req.body);
    const settings = await SiteSettings.findOne({ key: 'primary' });
    if (!settings) {
      throw new AppError('Site settings not initialized', 500);
    }

    const valid = await bcrypt.compare(pin, settings.playerPinHash);
    if (!valid) {
      res.status(401).json({
        error: 'Oops! That secret PIN does not match the gift lock. Try again!',
      });
      return;
    }

    const token = signToken(
      { sub: 'default-player', role: 'player' },
      '7d'
    );
    setAuthCookie(res, PLAYER_COOKIE_NAME, token, SEVEN_DAYS_MS);
    res.json({ authenticated: true, recipientName: settings.recipientName });
  } catch (err) {
    next(err);
  }
}

export function getPlayerSession(req: Request, res: Response): void {
  const token = req.cookies?.[PLAYER_COOKIE_NAME];
  if (!token) {
    res.json({ authenticated: false });
    return;
  }
  try {
    const payload = verifyToken(token);
    res.json({ authenticated: payload.role === 'player' });
  } catch {
    res.json({ authenticated: false });
  }
}

export function logoutPlayer(_req: Request, res: Response): void {
  clearAuthCookie(res, PLAYER_COOKIE_NAME);
  res.json({ ok: true });
}

export async function loginAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = adminLoginSchema.parse(req.body);
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken(
      { sub: String(admin._id), role: 'admin', email: admin.email },
      '1d'
    );
    setAuthCookie(res, ADMIN_COOKIE_NAME, token, ONE_DAY_MS);
    res.json({ authenticated: true, email: admin.email });
  } catch (err) {
    next(err);
  }
}

export function getAdminSession(req: Request, res: Response): void {
  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token) {
    res.json({ authenticated: false });
    return;
  }
  try {
    const payload = verifyToken(token);
    if (payload.role !== 'admin') {
      res.json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true, email: payload.email });
  } catch {
    res.json({ authenticated: false });
  }
}

export function logoutAdmin(_req: Request, res: Response): void {
  clearAuthCookie(res, ADMIN_COOKIE_NAME);
  res.json({ ok: true });
}
