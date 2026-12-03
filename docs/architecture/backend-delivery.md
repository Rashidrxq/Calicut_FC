# Calicut FC backend delivery

Use the existing NestJS service in apps/api, PostgreSQL 16 and version-controlled Prisma migrations. Each phase ends with a working path that the next phase can reuse.

| Phase | Deliverable | Completion check |
| --- | --- | --- |
| 1 | Reproducible database and API foundation | Install from the lockfile, migrate a fresh database, repeat the seed, and verify HTTP health and database tests. |
| 2 | Invite-only admin access | An invited admin signs in with MFA. Anonymous and unauthorized writes fail. Logout invalidates the session. |
| 3 | Squad and coaching staff | An admin saves a player or coach with a photograph and editable attributes, then reopens the draft after signing in again. |
| 4 | Publishing to the public site | Import the current squad with its existing URLs. Publish a player to squad and profile pages. Draft edits stay private and a failed build preserves the last live version. |
| 5 | News, blog and moments | Publish an article or an approved YouTube or Instagram link using the existing public components. |
| 6 | Match operations | Create a fixture, select its squad, record goals and the final result, and publish a fixture-specific matchday guide. |
| 7 | Fan voting | Open and close a poll and enforce a single vote per eligible account, including simultaneous submissions. |
| 8 | Sponsors and store catalogue | Manage seasonal sponsor roles, product photos, variants and availability through the dashboard. |
| 9 | Production operations | Separate staging and production, restrict credentials, monitor health and publishing failures, rehearse backups, restore and rollback. |
| 10 | Ticket reservations | Reserve capacity atomically, expire or cancel holds and issue a demo pass. Payment processing is deferred. |

## Run Phase 1 locally

Use Node 22.12+ or Node 24 LTS, npm, and Docker Compose. From apps/api, copy .env.example to .env once and keep its development-only connection settings for the local database. On Windows use PowerShell Copy-Item .env.example .env. On macOS or Linux use cp .env.example .env. An existing DATABASE_URL in the terminal overrides the file, so start with a fresh terminal.

Load the supplied development settings into that terminal. On macOS or Linux:

```sh
set -a
. ./.env
set +a
```

Quote DATABASE_URL in .env when using a shell, since connection options can contain an ampersand. On PowerShell, load the supplied key/value file with:

```powershell
Get-Content .env | Where-Object { $_ -match '^[A-Z_]+=' } | ForEach-Object {
  $name, $value = $_ -split '=', 2
  [Environment]::SetEnvironmentVariable($name, $value.Trim('"'), 'Process')
}
```

Run in apps/api:

```sh
docker compose up -d --wait
npm ci --ignore-scripts
npm run build
npm run db:migrate
npm run db:seed
npm run db:seed
npm run lint
npm run test
npm run test:db
npm run start
```

Open http://127.0.0.1:3001/api/v1/health/ready and check for HTTP 200 and database status ok. Liveness is available at /api/v1/health/live. The QA seed creates one draft player and is for a disposable development or test database. Use Ctrl+C to stop the API and docker compose stop to stop the database while keeping its volume.
