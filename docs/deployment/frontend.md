# Public Website Deployment Guide (Frontend)

This guide covers deploying the public Calicut FC website located at the repository root (`/`).

---

## 1. Build Overview
- **Framework:** React 19 + Vite 8 + Tailwind CSS v4
- **Root Directory:** `/` (repository root)
- **Install Command:** `npm ci`
- **Build Command:** `npm run build` (runs all 41 unit tests, builds `dist/`, and prerenders 50 static/SSR pages)
- **Output Directory:** `dist`
- **Dev Server:** `npm run dev` (`http://localhost:5173`)

---

## 2. Environment Variables

Vite bakes `VITE_*` variables into the bundle **at build time** (`npm run build`). See `.env.example` at the repo root.

| Variable | Required | Example | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE` | Yes (Production) | `/api/v1/public` *(single Vercel project)* or `https://api.yourdomain.com/api/v1/public` | Base URL for all `/api/v1/public/*` calls in `src/lib/public-api.js`. Defaults to `http://127.0.0.1:3001/api/v1/public` in local dev. |

> **Important:** Whenever you change `VITE_API_BASE`, you must **rebuild / redeploy** the frontend so Vite embeds the new URL.

---

## 3. Hosting Options

### Option A: Vercel (Recommended for Frontend)
1. Import your GitHub repository (`FrnMhd/Calicut_FC`, branch `feat/unified-backend-cms` or `main` after merge).
2. Keep **Root Directory** as `.` (repo root).
3. Framework Preset: **Vite** (`Build Command`: `npm run build`, `Output Directory`: `dist`).
4. Go to **Project Settings → Environment Variables** and add:
   - `VITE_API_BASE` = `https://your-backend-domain.com/api/v1/public`
5. Deploy. (`vercel.json` already configures `cleanUrls: true` and `trailingSlash: false`.)

### Option B: Netlify / Cloudflare Pages
1. Connect the repository with **Root Directory** `.`, **Build Command** `npm run build`, and **Publish/Output Directory** `dist`.
2. Add `VITE_API_BASE=https://your-backend-domain.com/api/v1/public` in the dashboard **Environment Variables**.
3. Configure SPA fallback (`/* -> /index.html`, status `200`) if not using the prerendered HTML files directly.

### Option C: Your Own VPS (Nginx / Caddy)
1. Create `<repo-root>/.env` (gitignored):
   ```env
   VITE_API_BASE=https://your-backend-domain.com/api/v1/public
   ```
2. Build on the VPS (or CI):
   ```sh
   npm ci
   npm run build
   ```
3. Serve the generated `dist/` folder with Nginx or Caddy over HTTPS, with `try_files $uri $uri.html $uri/ /index.html;`.

---

## 4. Backend CORS Requirement
After deploying the frontend, copy its exact origin (e.g. `https://calicut-fc.vercel.app`) into the backend's **`PUBLIC_ORIGIN`** environment variable (comma-separated if you have multiple domains, e.g. `https://calicut-fc.vercel.app,https://calicutfc.in`).
