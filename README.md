# Amálka's Cocoa Kingdom — Personalised 2D Adventure Gift Game

A personalised browser-based 2D platformer gift game themed around **Víla Amálka**, **The Powerpuff Girls** (Blossom, Bubbles, Buttercup), and **Chocolate & Cocoa**, built with **MERN + Phaser 4 + TypeScript + Tailwind CSS + Framer Motion + Cloudinary**.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Phaser 4 (`4.3.0`), Tailwind CSS v4, Framer Motion, React Router
- **Backend:** Node.js, Express 5, TypeScript, MongoDB Atlas + Mongoose, JWT HTTP-only cookies, `bcryptjs`, `helmet`, `express-rate-limit`, `zod`
- **Image Storage:** Cloudinary (server-signed direct uploads for characters, achievements, and game assets)

## Project Structure

```
GameAmalka/
├── client/                  # React + Vite + Phaser 4 frontend
│   ├── public/placeholders/ # Original SVG placeholders for initial heroes & memories
│   └── src/
│       ├── components/      # Navbar, ConfirmDialog, CloudinaryUploadButton, ProtectedRoute
│       ├── context/         # AuthContext (player PIN + admin session + progress)
│       ├── game/            # Phaser 4 engine (BootScene, PlayScene, levels/level1.ts, sound.ts)
│       ├── pages/           # LandingPage, CharacterSelectPage, GamePage, AchievementsPage, AdminPage
│       ├── services/        # Typed API client
│       └── types/           # Shared TypeScript interfaces
├── server/                  # Express + Mongoose backend
│   └── src/
│       ├── config/          # env, MongoDB connection, Cloudinary signed upload helpers
│       ├── controllers/     # authController, gameController, achievementController, adminController
│       ├── middleware/      # requirePlayer, requireAdmin, rateLimit, errorHandler
│       ├── models/          # Admin, SiteSettings, Character, Achievement, GameAsset, PlayerProgress, CoinTransaction
│       ├── routes/          # Express routers
│       ├── scripts/         # seed.ts
│       ├── services/        # seedService.ts
│       └── validators/      # Zod schemas
├── .env.example
└── package.json
```

## Local Setup

1. **Install dependencies:**
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` in the repository root and fill in your values:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A long random secret string (32+ characters)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD`: Initial administrator credentials
   - `DEFAULT_PLAYER_PIN`: Initial 4-digit gift PIN (default `1234`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Your Cloudinary account keys

3. **Seed the database:**
   ```bash
   npm run seed
   ```
   This creates the initial Admin user, `SiteSettings` (with hashed 4-digit PIN), the 4 initial characters (Víla Amálka, Blossom, Bubbles, Buttercup), and 4 starter memory achievements.

4. **Run in development:**
   In two terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
   Open `http://localhost:5173`.
   - Player PIN: `1234` (or your configured `DEFAULT_PLAYER_PIN`)
   - Admin Dashboard: `http://localhost:5173/admin`

## Testing & Production Build

```bash
# Run backend & frontend tests
npm test

# Build server and client for production
npm run build
```

## Deployment Guide

### Backend (Render / Railway / Fly.io)
1. Deploy the `server/` directory.
2. Build command: `npm install && npm run build`
3. Start command: `npm start`
4. Set environment variables (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DEFAULT_PLAYER_PIN`, `CLOUDINARY_*`, `NODE_ENV=production`).
5. Run `npm run seed` once against your production database.

### Frontend (Vercel / Netlify / Cloudflare Pages)
1. Deploy the `client/` directory.
2. Build command: `npm install && npm run build`
3. Output directory: `dist`
4. Configure `/api/*` rewrite/proxy to your deployed backend URL (or set up a custom domain so HTTP-only cookies work on the same site; in cross-origin deployments `sameSite: 'none'; secure: true` is automatically enabled when `NODE_ENV=production`).
