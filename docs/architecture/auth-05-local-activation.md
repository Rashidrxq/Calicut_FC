# AUTH-05 · Local administrator activation
No production deployment is authorized. The browser integration workflow creates and removes a random test administrator; never use a production database for tests. Dashboard content is still in-memory.
Prerequisites: Node 22, Git, Docker Desktop with Compose. Use the existing engineering/phase-4-cms branch.
## Windows PowerShell
From repository root:
```powershell
git switch engineering/phase-4-cms
git pull --ff-only
cd apps/api
docker compose up -d --wait
$env:DATABASE_URL = 'postgresql://cfc:cfc_local_only@127.0.0.1:5432/cfc?connect_timeout=3&pool_timeout=3'
$env:ADMIN_ORIGIN = 'http://127.0.0.1:5174'
$env:HOST = '127.0.0.1'
$env:PORT = '3001'
$env:NODE_ENV = 'development'
npm ci --ignore-scripts
npm run build
npm run db:migrate
npm start
```
Keep this terminal open. In another terminal, from repository root:
```powershell
cd apps/api
$env:DATABASE_URL = 'postgresql://cfc:cfc_local_only@127.0.0.1:5432/cfc?connect_timeout=3&pool_timeout=3'
node prisma/invite-admin.cjs 'YOUR_ADMIN_EMAIL'
```
Use your actual email. The CLI emits a private one-hour single-use invitation. Do not paste it into chat, commit it, or share logs. In a third terminal from repository root:
```powershell
cd apps/cms
npm ci --ignore-scripts
npm run dev -- --mode cms-admin
```
Open http://127.0.0.1:5174 (not localhost; exact origin must match). Choose Use an invitation, enter email, choose a unique password of at least 15 characters and confirm it, enter the invitation, then create administrator password. Sign out and sign in with that email/password. Keep the password in a password manager. Refresh to verify session persistence. The local DB password is a development-only Compose credential and must never be used on a public server. Use the same database volume to retain the account across restarts; docker compose down does not delete it, but down -v does. No public registration, reset endpoint or additional credential enrollment is provided yet.
## CI verification
Backend workflow uses isolated PostgreSQL and real Chromium with the Vite same-origin proxy. The test verifies invitation CLI, invalid confirmation, enrollment, database hash and cookie, direct protected-route access, refresh, logout, invalid login, valid login, disabled account rejection. No browser screenshot or storage-state artifact containing credentials is saved. The regular CMS preview regression workflow remains separate.
