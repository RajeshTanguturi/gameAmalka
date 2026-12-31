import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { ensureSeeded } from '../services/seedService.js';
import { env } from '../config/env.js';
import { Character } from '../models/Character.js';
import { Achievement } from '../models/Achievement.js';

let mongod: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  await ensureSeeded();
});

afterAll(async () => {
  await disconnectDB();
  if (mongod) {
    await mongod.stop();
  }
});

describe('GameAmalka Backend API', () => {
  let playerAgent: ReturnType<typeof request.agent>;
  let adminAgent: ReturnType<typeof request.agent>;

  beforeEach(() => {
    playerAgent = request.agent(app);
    adminAgent = request.agent(app);
  });

  it('returns public settings without exposing playerPinHash', async () => {
    const res = await request(app).get('/api/auth/settings');
    expect(res.status).toBe(200);
    expect(res.body.recipientName).toBeDefined();
    expect(res.body.heading).toBeDefined();
    expect(res.body.playerPinHash).toBeUndefined();
  });

  it('rejects wrong PIN and accepts valid 4-digit PIN with HTTP-only cookie', async () => {
    const badRes = await playerAgent
      .post('/api/auth/pin/verify')
      .send({ pin: '9999' });
    expect(badRes.status).toBe(401);

    const okRes = await playerAgent
      .post('/api/auth/pin/verify')
      .send({ pin: env.defaultPlayerPin });
    expect(okRes.status).toBe(200);
    expect(okRes.body.authenticated).toBe(true);
    expect(okRes.headers['set-cookie']).toBeDefined();
  });

  it('blocks unauthenticated player and blocks player from admin routes', async () => {
    const unauth = await request(app).get('/api/game/characters');
    expect(unauth.status).toBe(401);

    await playerAgent.post('/api/auth/pin/verify').send({ pin: env.defaultPlayerPin });
    const adminCheck = await playerAgent.get('/api/admin/characters');
    expect(adminCheck.status).toBe(401);
  });

  it('supports idempotent cocoa pod collection and atomic achievement unlocking', async () => {
    await playerAgent.post('/api/auth/pin/verify').send({ pin: env.defaultPlayerPin });

    // Collect 5 pods idempotently
    const r1 = await playerAgent
      .post('/api/game/progress/collect')
      .send({ runId: 'run-test-1', collectibleId: 'pod-1', amount: 5 });
    expect(r1.status).toBe(200);
    expect(r1.body.coinBalance).toBe(5);
    expect(r1.body.duplicate).toBe(false);

    // Duplicate same runId + collectibleId should not award again
    const r2 = await playerAgent
      .post('/api/game/progress/collect')
      .send({ runId: 'run-test-1', collectibleId: 'pod-1', amount: 5 });
    expect(r2.status).toBe(200);
    expect(r2.body.coinBalance).toBe(5);
    expect(r2.body.duplicate).toBe(true);

    // Try unlocking expensive achievement (cost 30) -> should fail
    const expensive = await Achievement.findOne({ coinCost: 30 });
    expect(expensive).toBeTruthy();
    const failUnlock = await playerAgent.post(`/api/achievements/${expensive!._id}/unlock`);
    expect(failUnlock.status).toBe(400);

    // Unlock cost-5 achievement -> should succeed and leave 0 balance
    const affordable = await Achievement.findOne({ coinCost: 5 });
    expect(affordable).toBeTruthy();
    const okUnlock = await playerAgent.post(`/api/achievements/${affordable!._id}/unlock`);
    expect(okUnlock.status).toBe(200);
    expect(okUnlock.body.unlocked).toBe(true);
    expect(okUnlock.body.coinBalance).toBe(0);

    // Re-unlocking same achievement should be idempotent and not charge again
    const repeatUnlock = await playerAgent.post(`/api/achievements/${affordable!._id}/unlock`);
    expect(repeatUnlock.status).toBe(200);
    expect(repeatUnlock.body.alreadyUnlocked).toBe(true);
    expect(repeatUnlock.body.coinBalance).toBe(0);
  });

  it('allows admin to add character, reset coins, and reset game without deleting definitions', async () => {
    const loginRes = await adminAgent
      .post('/api/auth/admin/login')
      .send({ email: env.adminEmail, password: env.adminPassword });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.authenticated).toBe(true);

    const createChar = await adminAgent.post('/api/admin/characters').send({
      name: 'Cocoa Sprite',
      description: 'A custom test sprite',
      portraitUrl: '/placeholders/characters/amalka.svg',
      accentColor: '#d97706',
      isActive: true,
      sortOrder: 5,
    });
    expect(createChar.status).toBe(201);
    expect(createChar.body.character.name).toBe('Cocoa Sprite');

    const resetCoins = await adminAgent
      .post('/api/admin/progress/reset-coins')
      .send({ coinBalance: 42 });
    expect(resetCoins.status).toBe(200);
    expect(resetCoins.body.progress.coinBalance).toBe(42);

    const resetGame = await adminAgent.post('/api/admin/progress/reset-game');
    expect(resetGame.status).toBe(200);
    expect(resetGame.body.progress.coinBalance).toBe(0);
    expect(resetGame.body.progress.unlockedAchievements).toHaveLength(0);

    // Ensure characters and achievements still exist
    const charCount = await Character.countDocuments();
    const achCount = await Achievement.countDocuments();
    expect(charCount).toBeGreaterThanOrEqual(5);
    expect(achCount).toBeGreaterThanOrEqual(4);
  });
});
