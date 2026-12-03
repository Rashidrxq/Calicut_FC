# Unified Backend & `/admin` CMS Deployment Guide

This guide covers deploying the unified backend (`apps/api`) together with the Admin CMS SPA (`apps/cms`), Neon PostgreSQL 16, and Cloudinary / S3 / Local media storage.

---

## 1. Architecture Summary
The backend runs as **one unified Node.js service** (`apps/api`):
- `https://your-backend-domain.com/admin` → serves the built `apps/cms/dist` React app
- `https://your-backend-domain.com/api/v1/admin/*` → protected CMS endpoints (`AdminGuard` / `SuperAdminGuard`, same-origin `SameSite=Strict` cookies)
- `https://your-backend-domain.com/api/v1/public/*` → read-only public endpoints (CORS enabled for `PUBLIC_ORIGIN`)
- `https://your-backend-domain.com/api/v1/health/ready` → readiness health check (verifies Postgres connection)

> **Critical Mode Flag:** `apps/cms` **must** be built with `--mode cms-admin` (`npm run build -- --mode cms-admin`). Without `--mode cms-admin`, the production CMS displays `"CMS unavailable"` and uses mock mode.

---

## 2. Environment Variables (`apps/api`)

Never commit `.env` to Git. Set these in your host's **Environment Variables** dashboard (Render/Railway) or in `apps/api/.env` on a VPS.

### Core Server & Database
| Variable | Required | Example | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Yes | `production` | Must be `production` in deployed environments (`development` locally). |
| `HOST` | Yes | `0.0.0.0` | Bind address (`0.0.0.0` for Render/Railway/Docker; `127.0.0.1` behind local Nginx). |
| `PORT` | Yes | `3001` | Port the NestJS HTTP server listens on (Render sets `PORT` automatically). |
| `DATABASE_URL` | Yes | `postgresql://user:pass@ep-xxx.neon.tech/cfc_db?sslmode=require` | PostgreSQL 16 connection string (Neon recommended). |
| `ADMIN_ORIGIN` | Yes | `https://your-backend-domain.com` | **Exact HTTPS origin** where `/admin` is accessed. Required for `__Host-cfc-session` cookies & CSRF origin check. |
| `PUBLIC_ORIGIN` | Yes | `https://calicut-fc.vercel.app` | Comma-separated list of allowed public website origins for `/api/v1/public/*` CORS. |
| `PUBLIC_API_ORIGIN` | Optional | `https://your-backend-domain.com` | Used to build full URLs when `MEDIA_STORAGE=local`. |
| `ADMIN_DIST_DIR` | Optional | `/app/apps/cms/dist` | Override path to built `apps/cms/dist` (auto-detected at `../cms/dist` or `apps/cms/dist`). |

### Media Storage (`MEDIA_STORAGE`)
Switchable between **3 drivers** without changing any frontend or CMS code:

1. **Cloudinary (`MEDIA_STORAGE=cloudinary` — Recommended for Render/Railway)**
   ```env
   MEDIA_STORAGE=cloudinary
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
2. **S3-Compatible (`MEDIA_STORAGE=s3` — AWS S3, Cloudflare R2, MinIO, Supabase S3)**
   ```env
   MEDIA_STORAGE=s3
   S3_BUCKET=calicut-fc-media
   S3_REGION=auto
   S3_ENDPOINT=https://<account_id>.r2.cloudflarestorage.com
   S3_FORCE_PATH_STYLE=false
   S3_ACCESS_KEY_ID=your_access_key
   S3_SECRET_ACCESS_KEY=your_secret_key
   S3_PUBLIC_BASE_URL=https://cdn.yourdomain.com
   ```
3. **Local Disk (`MEDIA_STORAGE=local` — Local dev or VPS with persistent disk)**
   ```env
   MEDIA_STORAGE=local
   MEDIA_LOCAL_DIR=./uploads
   PUBLIC_API_ORIGIN=http://127.0.0.1:3001
   ```

---

## 3. Build & Start Commands

Because `apps/api` serves `apps/cms/dist` at `/admin`, both must be built before starting:

```sh
# 1. Build the Admin CMS in cms-admin mode
cd apps/cms
npm ci --include=dev
npm run build -- --mode cms-admin

# 2. Build the Backend API & generate Prisma client
cd ../api
npm ci --include=dev --ignore-scripts
npm run build

# 3. Apply database migrations & start server
npm run db:migrate
npm start
```

---

## 4. Hosting Options

### Option A: Render + Neon Postgres
1. Create a **Web Service** on Render pointing to your fork (`feat/unified-backend-cms`).
2. **Root Directory:** leave as `.` (repo root) so the build can build both `apps/cms` and `apps/api`, **or** set:
   - **Build Command:**
     `cd apps/cms && npm ci --include=dev && npm run build -- --mode cms-admin && cd ../api && npm ci --include=dev --ignore-scripts && npm run build`
   - **Start Command:**
     `cd apps/api && npm run db:migrate && npm start`
3. **Health Check Path:** `/api/v1/health/ready`
4. Add all environment variables from Section 2 (`NODE_ENV=production`, `HOST=0.0.0.0`, `DATABASE_URL` from Neon, `ADMIN_ORIGIN=https://<your-render-service>.onrender.com`, `PUBLIC_ORIGIN`, `MEDIA_STORAGE=cloudinary`, etc.).

### Option B: Own VPS (Ubuntu/Debian + Node 22 + PM2 + Caddy/Nginx)
1. Install **Node.js 22+**, **PM2** (`npm i -g pm2`), and **Caddy** (auto-HTTPS) or **Nginx**.
2. Clone the repo and create `apps/api/.env` with production values (`HOST=127.0.0.1`, `PORT=3001`, `ADMIN_ORIGIN=https://api.yourdomain.com`).
3. Run the build commands from Section 3.
4. Start the API under PM2 from `apps/api`:
   ```sh
   pm2 start dist/main.js --name calicut-fc-api
   pm2 save
   ```
5. Reverse-proxy `api.yourdomain.com` → `127.0.0.1:3001` (with Caddy: `reverse_proxy 127.0.0.1:3001`).

### Option C: Single-Domain Setup (Vercel Frontend + Render Backend Rewrites)
Already configured in root `vercel.json` (`https://calicut-fc.vercel.app` → `https://calicut-fc.onrender.com`):
1. Deploy `apps/api` + `/admin` on Render (Option A above) with `ADMIN_ORIGIN=https://calicut-fc.vercel.app` and `PUBLIC_ORIGIN=https://calicut-fc.vercel.app`.
2. On the `calicut-fc` Vercel project (**Root Directory:** `.`), set `VITE_API_BASE=/api/v1/public`.
3. `vercel.json` rewrites `/api/:path*`, `/admin`, and `/admin/:path*` to `https://calicut-fc.onrender.com`, so everything runs under `https://calicut-fc.vercel.app`.

---

## 5. First-Time Database & Media Seeding (Fresh Neon DB)

> **Note:** Your current Neon database (`cfc_db`) and Cloudinary account (`wzrxx7yt`) are **already seeded**. You only need to run this step if you provision a brand-new empty database/media account.

Once migrations (`npm run db:migrate`) have run:
1. **Seed all club data & upload static media to Cloudinary/S3/Local:**
   ```sh
   cd apps/api && node prisma/seed-static-site.cjs
   ```
   This idempotent script:
   - Uploads all static media (`public/players/*.webp`, `public/opponents/*.webp`, `public/sponsors/*`, `public/matchday/*.webp`, `public/crest.webp`, and `src/assets/match.webp`, `shield.webp`, `champions.webp`) to whichever `MEDIA_STORAGE` driver is configured (`cloudinary`, `s3`, or `local`) and records them in `MediaAsset`.
   - Upserts **31 players**, **2 honours**, **3 news articles**, **11 fixtures**, **3 store products**, **5 sponsors**, and **4 site settings** (`club-info`, `homepage`, `seo`, `supporters`) as `PUBLISHED`.
   *(Safe to re-run: it skips already-uploaded assets and upserts DB records by slug/key.)*

2. **Invite your first `SUPER_ADMIN`** (valid 1 hour):
   ```sh
   cd apps/api && node prisma/invite-admin.cjs your-email@calicutfc.in
   ```
3. Open `https://your-backend-domain.com/admin`, click **Use an invitation**, enter your email, a 15+ character password, and the generated token. Subsequent admins can be invited directly from `/admin/administrators`.
