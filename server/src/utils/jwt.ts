import jwt from 'jsonwebtoken';
import { Response } from 'express';
import { env } from '../config/env.js';

export interface TokenPayload {
  sub: string;
  role: 'player' | 'admin';
  email?: string;
}

export const PLAYER_COOKIE_NAME = 'amalka_player_token';
export const ADMIN_COOKIE_NAME = 'amalka_admin_token';

export function signToken(payload: TokenPayload, expiresIn: string): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn } as jwt.SignOptions);
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtSecret) as TokenPayload;
}

export function setAuthCookie(
  res: Response,
  name: string,
  token: string,
  maxAgeMs: number
): void {
  const isProd = env.nodeEnv === 'production';
  res.cookie(name, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: maxAgeMs,
    path: '/',
  });
}

export function clearAuthCookie(res: Response, name: string): void {
  const isProd = env.nodeEnv === 'production';
  res.clearCookie(name, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  });
}
